import { TILE_SIZE, PALETTE, CELL_TYPE } from './config.js';

export class WorldRenderer {
  constructor(canvas, assets, charBank) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.assets = assets;
    this.charBank = charBank;

    this.floorCanvas = document.createElement('canvas');
    this.wallCanvas = document.createElement('canvas');
    this.showDebug = false;
  }

  inRect(x, y, r) {
    return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
  }

  getRoomAt(map, x, y) {
    for (const z of map.zones) {
      if (this.inRect(x, y, z)) return z;
    }
    return null;
  }

  getWallPlasterColor(zone) {
    if (!zone) return PALETTE.wallPlasterWarm;
    if (zone.floor === 'tileBath') return PALETTE.wallPlasterCool;
    if (zone.floor === 'woodMaple') return PALETTE.wallPlasterPink;
    if (zone.floor === 'woodAsh' || zone.floor === 'cork') return PALETTE.wallPlasterSage;
    return PALETTE.wallPlasterWarm;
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

    // 1. Rich multi-variant exterior grass
    for (let y = 0; y < map.height; y++) {
      for (let x = 0; x < map.width; x++) {
        const hash = (x * 37 + y * 17) % 31;
        const tile = hash === 0
          ? this.assets.tiles.grassFlower
          : (hash % 3 === 0 ? this.assets.tiles.grass1 : this.assets.tiles.grass0);
        fCtx.drawImage(tile, x * TILE_SIZE, y * TILE_SIZE);
      }
    }

    // 2. Stone pathways
    for (const p of map.paths || []) {
      for (let y = p.y; y < p.y + p.h; y++) {
        for (let x = p.x; x < p.x + p.w; x++) {
          fCtx.drawImage(this.assets.tiles.stone, x * TILE_SIZE, y * TILE_SIZE);
        }
      }
    }

    // 3. Room & Facility Floors
    for (const z of map.zones) {
      const tile = this.assets.tiles[z.floor] || this.assets.tiles.woodOak;
      for (let y = z.y; y < z.y + z.h; y++) {
        for (let x = z.x; x < z.x + z.w; x++) {
          fCtx.drawImage(tile, x * TILE_SIZE, y * TILE_SIZE);
        }
      }
      // Subtle border framing for outdoor decks/playground
      if (!z.indoor && z.floor !== 'grass') {
        fCtx.strokeStyle = 'rgba(30, 25, 24, 0.35)';
        fCtx.lineWidth = 1;
        fCtx.strokeRect(z.x * TILE_SIZE + 0.5, z.y * TILE_SIZE + 0.5, z.w * TILE_SIZE - 1, z.h * TILE_SIZE - 1);
      }
    }

    // 4. Seamless Doorway Thresholds (FIX: eliminates green grass showing in doorways!)
    for (const d of map.doorways) {
      const sampleRoom =
        this.getRoomAt(map, d.x - 1, d.y) ||
        this.getRoomAt(map, d.x + d.w, d.y) ||
        this.getRoomAt(map, d.x, d.y - 1) ||
        this.getRoomAt(map, d.x, d.y + d.h);
      const tile = sampleRoom ? (this.assets.tiles[sampleRoom.floor] || this.assets.tiles.tileCream) : this.assets.tiles.stone;
      for (let y = d.y; y < d.y + d.h; y++) {
        for (let x = d.x; x < d.x + d.w; x++) {
          fCtx.drawImage(tile, x * TILE_SIZE, y * TILE_SIZE);
          // Subtle wooden/stone door sill line
          fCtx.fillStyle = 'rgba(42, 30, 22, 0.16)';
          fCtx.fillRect(x * TILE_SIZE, y * TILE_SIZE + 14, TILE_SIZE, 2);
        }
      }
    }

    // 5. Decorative Non-Colliding Area Rugs & Welcome Mat (Visual polish only)
    this.drawAreaRugs(fCtx, map);

    // 6. Water Basins (Tiled Pool Coping + Organic Rounded Duck Pond)
    for (const wz of map.waterZones || []) {
      const pxX = wz.x * TILE_SIZE;
      const pxY = wz.y * TILE_SIZE;
      const pxW = wz.w * TILE_SIZE;
      const pxH = wz.h * TILE_SIZE;

      if (wz.tile === 'water') {
        // Swimming pool coping rim
        fCtx.fillStyle = '#e8e2d5';
        fCtx.fillRect(pxX - 3, pxY - 3, pxW + 6, pxH + 6);
        fCtx.strokeStyle = PALETTE.outline;
        fCtx.lineWidth = 1;
        fCtx.strokeRect(pxX - 3.5, pxY - 3.5, pxW + 7, pxH + 7);
        for (let y = wz.y; y < wz.y + wz.h; y++) {
          for (let x = wz.x; x < wz.x + wz.w; x++) {
            fCtx.drawImage(this.assets.tiles.water, x * TILE_SIZE, y * TILE_SIZE);
          }
        }
        // Pool depth shadow at north edge + chrome ladder at west edge (56,8)
        fCtx.fillStyle = 'rgba(20, 62, 94, 0.35)';
        fCtx.fillRect(pxX, pxY, pxW, 6);
        fCtx.fillStyle = '#dce6ed';
        fCtx.fillRect(pxX - 3, (wz.y + 2) * TILE_SIZE + 3, 7, 2);
        fCtx.fillRect(pxX - 3, (wz.y + 2) * TILE_SIZE + 10, 7, 2);
        fCtx.drawImage(this.assets.decals.floatie, (wz.x + 5) * TILE_SIZE, (wz.y + 2) * TILE_SIZE);
      } else {
        // Organic rounded Duck Pond with cobblestone rim & lily pads
        fCtx.fillStyle = PALETTE.pondRim;
        fCtx.fillRect(pxX + 4, pxY, pxW - 8, pxH);
        fCtx.fillRect(pxX, pxY + 4, pxW, pxH - 8);
        fCtx.fillStyle = PALETTE.pondA;
        fCtx.fillRect(pxX + 6, pxY + 3, pxW - 12, pxH - 6);
        fCtx.fillRect(pxX + 3, pxY + 6, pxW - 6, pxH - 12);
        // Lily pads
        fCtx.fillStyle = '#4ea854';
        fCtx.fillRect(pxX + 18, pxY + 14, 10, 8);
        fCtx.fillRect(pxX + pxW - 30, pxY + pxH - 22, 12, 9);
        fCtx.fillStyle = '#f28ca0';
        fCtx.fillRect(pxX + 21, pxY + 16, 4, 4);
      }
    }

    // 7. Continuous Connected Outer Perimeter Fence + Brick Gate Pillars
    this.drawContinuousFence(fCtx, map);

    // 8. Seamless Auto-Tiled Cutaway Walls (FIX: zero zebra gaps!)
    for (let y = 1; y < map.height - 1; y++) {
      for (let x = 1; x < map.width - 1; x++) {
        if (grid.get(x, y) !== CELL_TYPE.SOLID_WALL) continue;

        const pxX = x * TILE_SIZE;
        const pxY = y * TILE_SIZE;
        const southRoom = this.getRoomAt(map, x, y + 1);
        const hasWallS = grid.get(x, y + 1) === CELL_TYPE.SOLID_WALL;
        const hasWallN = grid.get(x, y - 1) === CELL_TYPE.SOLID_WALL;
        const hasWallW = grid.get(x - 1, y) === CELL_TYPE.SOLID_WALL;
        const hasWallE = grid.get(x + 1, y) === CELL_TYPE.SOLID_WALL;

        // Solid dark charcoal top-cap fills the FULL 16x16 tile so vertical walls never break!
        wCtx.fillStyle = PALETTE.wallCap;
        wCtx.fillRect(pxX, pxY, TILE_SIZE, TILE_SIZE);

        // Subtle top-cap inner highlight along exposed edges
        wCtx.fillStyle = PALETTE.wallCapHi;
        if (!hasWallN) wCtx.fillRect(pxX, pxY + 2, TILE_SIZE, 2);
        if (!hasWallW) wCtx.fillRect(pxX + 2, pxY, 2, TILE_SIZE);

        // Outer light bevel on top/outer boundary
        wCtx.fillStyle = PALETTE.wallBevel;
        if (!hasWallN) wCtx.fillRect(pxX, pxY, TILE_SIZE, 2);
        if (!hasWallW) wCtx.fillRect(pxX, pxY, 2, TILE_SIZE);

        // Crisp 1px dark outline on south/east exterior edges
        wCtx.fillStyle = PALETTE.outline;
        if (!hasWallS) wCtx.fillRect(pxX, pxY + 15, TILE_SIZE, 1);
        if (!hasWallE) wCtx.fillRect(pxX + 15, pxY, 1, TILE_SIZE);

        // North-facing interior wall plaster elevation (visible when indoor room sits directly south)
        if (southRoom && southRoom.indoor && !hasWallS) {
          const plaster = this.getWallPlasterColor(southRoom);
          wCtx.fillStyle = plaster;
          wCtx.fillRect(pxX, pxY + 10, TILE_SIZE, 6);
          wCtx.fillStyle = PALETTE.wallTrim;
          wCtx.fillRect(pxX, pxY + 15, TILE_SIZE, 1);

          // Soft ambient occlusion shadow cast onto the indoor floor row below
          fCtx.fillStyle = 'rgba(24, 18, 14, 0.14)';
          fCtx.fillRect(pxX, (y + 1) * TILE_SIZE, TILE_SIZE, 4);

          // North exterior windows & interior framed family art
          if (y === 3 && x % 5 === 1 && hasWallW && hasWallE) {
            wCtx.fillStyle = PALETTE.outline;
            wCtx.fillRect(pxX + 1, pxY + 10, 14, 5);
            wCtx.fillStyle = '#9fd9fa';
            wCtx.fillRect(pxX + 2, pxY + 11, 12, 3);
            wCtx.fillStyle = '#ffffff';
            wCtx.fillRect(pxX + 7, pxY + 11, 2, 3);
          } else if (y > 3 && x % 6 === 2 && hasWallW && hasWallE) {
            wCtx.fillStyle = '#784e2e';
            wCtx.fillRect(pxX + 3, pxY + 10, 10, 4);
            wCtx.fillStyle = '#f2d06b';
            wCtx.fillRect(pxX + 4, pxY + 11, 8, 2);
          }
        }
      }
    }
  }

  drawAreaRugs(fCtx, map) {
    for (const z of map.zones) {
      if (z.id.includes('LIVING')) {
        const rx = (z.x + 2) * TILE_SIZE;
        const ry = (z.y + 3) * TILE_SIZE;
        const rw = Math.min(8, z.w - 4) * TILE_SIZE;
        const rh = Math.min(5, z.h - 5) * TILE_SIZE;
        fCtx.fillStyle = '#d9c4a3';
        fCtx.fillRect(rx, ry, rw, rh);
        fCtx.strokeStyle = '#9e5a44';
        fCtx.lineWidth = 2;
        fCtx.strokeRect(rx + 3, ry + 3, rw - 6, rh - 6);
      } else if (z.id.includes('HALL')) {
        // Patterned foyer welcome mat near front door
        const mx = z.x * TILE_SIZE + 4;
        const my = (z.y + z.h - 2) * TILE_SIZE;
        fCtx.fillStyle = '#8c4a3b';
        fCtx.fillRect(mx, my, z.w * TILE_SIZE - 8, 22);
        fCtx.strokeStyle = '#e5c173';
        fCtx.lineWidth = 1;
        fCtx.strokeRect(mx + 3, my + 3, z.w * TILE_SIZE - 14, 16);
      }
    }
  }

  drawContinuousFence(fCtx, map) {
    const wPx = map.width * TILE_SIZE;
    const hPx = map.height * TILE_SIZE;
    const g = map.frontGate;

    // Horizontal rails (top & bottom, skipping front gate)
    const drawRailH = (x0, x1, y) => {
      fCtx.fillStyle = PALETTE.outline;
      fCtx.fillRect(x0, y + 4, x1 - x0, 8);
      fCtx.fillStyle = '#b5804f';
      fCtx.fillRect(x0, y + 5, x1 - x0, 6);
      fCtx.fillStyle = '#d49d6a';
      fCtx.fillRect(x0, y + 5, x1 - x0, 2);
    };
    drawRailH(0, wPx, 0);
    drawRailH(0, g.x * TILE_SIZE, hPx - TILE_SIZE);
    drawRailH((g.x + g.w) * TILE_SIZE, wPx, hPx - TILE_SIZE);

    // Vertical rails (left & right)
    const drawRailV = (x, y0, y1) => {
      fCtx.fillStyle = PALETTE.outline;
      fCtx.fillRect(x + 4, y0, 8, y1 - y0);
      fCtx.fillStyle = '#b5804f';
      fCtx.fillRect(x + 5, y0, 6, y1 - y0);
    };
    drawRailV(0, 0, hPx);
    drawRailV(wPx - TILE_SIZE, 0, hPx);

    // Fence posts every 2 tiles
    for (let x = 0; x < map.width; x += 2) {
      this.drawPost(fCtx, x * TILE_SIZE, 0);
      if (!this.inRect(x, map.height - 1, g)) this.drawPost(fCtx, x * TILE_SIZE, hPx - TILE_SIZE);
    }
    for (let y = 0; y < map.height; y += 2) {
      this.drawPost(fCtx, 0, y * TILE_SIZE);
      this.drawPost(fCtx, wPx - TILE_SIZE, y * TILE_SIZE);
    }

    // Brick gate pillars flanking Front Gate
    const pillar = (pxX, pxY) => {
      fCtx.fillStyle = PALETTE.outline;
      fCtx.fillRect(pxX + 1, pxY + 1, 14, 14);
      fCtx.fillStyle = '#a85a46';
      fCtx.fillRect(pxX + 2, pxY + 2, 12, 12);
      fCtx.fillStyle = '#e8dfd1';
      fCtx.fillRect(pxX + 3, pxY + 3, 10, 4);
    };
    pillar((g.x - 1) * TILE_SIZE, hPx - TILE_SIZE);
    pillar((g.x + g.w) * TILE_SIZE, hPx - TILE_SIZE);
  }

  drawPost(ctx, pxX, pxY) {
    ctx.fillStyle = PALETTE.outline;
    ctx.fillRect(pxX + 3, pxY + 2, 10, 12);
    ctx.fillStyle = '#99643a';
    ctx.fillRect(pxX + 4, pxY + 3, 8, 10);
    ctx.fillStyle = '#d49d6a';
    ctx.fillRect(pxX + 4, pxY + 3, 8, 2);
  }

  render(map, grid, camera, entities, selectedEntity, timeSec) {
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

    ctx.fillStyle = '#243823';
    ctx.fillRect(0, 0, cw, ch);

    const offsetX = Math.round(cw / 2 - camera.x * camera.zoom);
    const offsetY = Math.round(ch / 2 - camera.y * camera.zoom);
    ctx.translate(offsetX, offsetY);
    ctx.scale(camera.zoom, camera.zoom);

    // Layer 1 & 2: Static pre-baked floors & seamless cutaway walls
    ctx.drawImage(this.floorCanvas, 0, 0);
    ctx.drawImage(this.wallCanvas, 0, 0);

    // Animated caustic water reflections
    for (const wz of map.waterZones || []) {
      ctx.fillStyle = wz.tile === 'water' ? PALETTE.waterFoam : 'rgba(204, 242, 232, 0.55)';
      const shift = Math.floor(timeSec * 2.5) % 3;
      for (let y = wz.y + 1; y < wz.y + wz.h - 1; y += 2) {
        for (let x = wz.x + 1; x < wz.x + wz.w - 1; x += 2) {
          ctx.fillRect(x * TILE_SIZE + shift * 2, y * TILE_SIZE + 5, 5, 1);
        }
      }
    }

    // Non-colliding outdoor garden lamps near front gate
    if (map.frontGate) {
      ctx.drawImage(this.assets.decals.lamp, (map.frontGate.x - 1) * TILE_SIZE, (map.frontGate.y - 1) * TILE_SIZE);
      ctx.drawImage(this.assets.decals.lamp, (map.frontGate.x + map.frontGate.w) * TILE_SIZE, (map.frontGate.y - 1) * TILE_SIZE);
    }

    // Layer 3: Y-Sorted Dynamic Queue (Furniture + Trees + All Active Family/Animals)
    const queue = [];

    for (const f of map.furniture) {
      const sprite = this.assets.props[f.sprite];
      if (!sprite) continue;
      queue.push({
        sortY: (f.y + f.h) * TILE_SIZE,
        draw: () => {
          ctx.fillStyle = 'rgba(24, 18, 14, 0.2)';
          ctx.fillRect(f.x * TILE_SIZE + 1, (f.y + f.h) * TILE_SIZE - 2, f.w * TILE_SIZE - 2, 3);
          ctx.drawImage(sprite, f.x * TILE_SIZE, f.y * TILE_SIZE, f.w * TILE_SIZE, f.h * TILE_SIZE);
        },
      });
    }

    for (const t of map.trees || []) {
      queue.push({
        sortY: (t.y + 2) * TILE_SIZE,
        draw: () => {
          ctx.fillStyle = 'rgba(20, 34, 18, 0.24)';
          ctx.fillRect(t.x * TILE_SIZE - 2, (t.y + 2) * TILE_SIZE - 6, 36, 7);
          ctx.drawImage(this.assets.props.tree, t.x * TILE_SIZE - 8, t.y * TILE_SIZE - 14);
        },
      });
    }

    for (const ent of entities) {
      queue.push({
        sortY: ent.py,
        draw: () => this.drawEntity(ctx, ent, selectedEntity === ent, timeSec),
      });
    }

    queue.sort((a, b) => a.sortY - b.sortY);
    for (const item of queue) item.draw();

    // Diegetic Nameplates & Speech Bubbles pass (always above sprites)
    for (const ent of entities) {
      const h = ent.def.kind === 'human' ? 24 : 16;
      const topY = Math.round(ent.py - h);
      this.drawNameplate(ctx, Math.round(ent.px), topY - 8, ent.def.name);
      if (ent.bubble) {
        this.drawSpeechBubble(ctx, Math.round(ent.px), topY - 22, ent.bubble);
      }
    }

    if (this.showDebug) {
      this.drawDebugOverlay(ctx, map, grid);
    }

    ctx.restore();
  }

  drawEntity(ctx, ent, isSelected, timeSec) {
    const bank = this.charBank.sprites[ent.def.id];
    if (!bank) return;

    const dir = ent.facing || 'down';
    let frame;
    if (ent.isMoving) {
      const arr = bank.walk[dir];
      frame = arr[Math.floor(timeSec * 8) % arr.length];
    } else {
      frame = bank.idle[dir];
    }

    const bob = ent.isMoving ? 0 : (Math.floor(timeSec * 2 + ent.phaseOffset) % 2);
    const sx = Math.round(ent.px - frame.width / 2);
    const sy = Math.round(ent.py - frame.height + 2 + bob * 0.5);

    if (isSelected) {
      ctx.fillStyle = 'rgba(242, 209, 91, 0.48)';
      ctx.fillRect(Math.round(ent.px - 7), Math.round(ent.py - 4), 14, 6);
    }

    ctx.fillStyle = 'rgba(18, 18, 24, 0.28)';
    ctx.fillRect(Math.round(ent.px - 5), Math.round(ent.py - 2), 10, 3);
    ctx.drawImage(frame, sx, sy);
  }

  drawNameplate(ctx, cx, topY, label) {
    ctx.font = 'bold 6px monospace';
    const tw = Math.ceil(ctx.measureText(label).width);
    const pw = tw + 6;
    const x = Math.round(cx - pw / 2);
    ctx.fillStyle = 'rgba(24, 24, 30, 0.84)';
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

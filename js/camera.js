import { TILE_SIZE } from './config.js';

export class Camera {
  constructor(canvas) {
    this.canvas = canvas;
    this.worldW = 70 * TILE_SIZE;
    this.worldH = 50 * TILE_SIZE;

    this.x = 0;
    this.y = 0;
    this.zoom = 1;
    this.targetZoom = 1;
    this.fitZoom = 1;
    this.minZoom = 0.5;
    this.maxZoom = 4.0;

    this.followTarget = null;
    this.isDragging = false;
    this.lastPointer = { x: 0, y: 0 };
    this.activePointers = new Map();
    this.lastPinchDist = null;

    this.bindInputs();
  }

  setWorldSize(tilesW, tilesH) {
    this.worldW = tilesW * TILE_SIZE;
    this.worldH = tilesH * TILE_SIZE;
    this.fitToProperty();
  }

  fitToProperty() {
    const rect = this.canvas.getBoundingClientRect();
    const vw = Math.max(1, rect.width);
    const vh = Math.max(1, rect.height);
    const pad = 16;
    this.fitZoom = Math.min((vw - pad) / this.worldW, (vh - pad) / this.worldH);
    this.minZoom = Math.min(this.fitZoom, 0.5);
    this.zoom = this.fitZoom;
    this.targetZoom = this.fitZoom;
    this.x = this.worldW / 2;
    this.y = this.worldH / 2;
    this.followTarget = null;
  }

  stepZoom(dir) {
    const steps = [this.fitZoom, 1, 2, 3, 4]
      .filter((v, i, arr) => v >= this.fitZoom - 0.01 && arr.indexOf(v) === i)
      .sort((a, b) => a - b);
    let idx = steps.findIndex((s) => s >= this.targetZoom - 0.05);
    if (idx === -1) idx = steps.length - 1;
    const nextIdx = Math.max(0, Math.min(steps.length - 1, idx + dir));
    this.targetZoom = steps[nextIdx];
  }

  update(dt) {
    this.zoom += (this.targetZoom - this.zoom) * Math.min(1, dt * 12);

    if (this.followTarget) {
      this.x += (this.followTarget.px - this.x) * Math.min(1, dt * 8);
      this.y += (this.followTarget.py - this.y) * Math.min(1, dt * 8);
    }

    this.x = Math.max(0, Math.min(this.worldW, this.x));
    this.y = Math.max(0, Math.min(this.worldH, this.y));
  }

  bindInputs() {
    this.canvas.addEventListener('pointerdown', (e) => {
      this.canvas.setPointerCapture(e.pointerId);
      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.activePointers.size === 1) {
        this.isDragging = true;
        this.lastPointer = { x: e.clientX, y: e.clientY };
      } else if (this.activePointers.size === 2) {
        this.isDragging = false;
        this.lastPinchDist = this.getPinchDistance();
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.activePointers.has(e.pointerId)) return;
      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this.activePointers.size === 2) {
        const dist = this.getPinchDistance();
        if (this.lastPinchDist && dist > 0) {
          const factor = dist / this.lastPinchDist;
          this.targetZoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.targetZoom * factor));
        }
        this.lastPinchDist = dist;
        return;
      }

      if (this.isDragging) {
        const dx = e.clientX - this.lastPointer.x;
        const dy = e.clientY - this.lastPointer.y;
        this.x -= dx / this.zoom;
        this.y -= dy / this.zoom;
        this.followTarget = null;
        this.lastPointer = { x: e.clientX, y: e.clientY };
      }
    });

    const endPointer = (e) => {
      this.activePointers.delete(e.pointerId);
      if (this.activePointers.size < 2) this.lastPinchDist = null;
      if (this.activePointers.size === 0) this.isDragging = false;
    };
    this.canvas.addEventListener('pointerup', endPointer);
    this.canvas.addEventListener('pointercancel', endPointer);

    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.15 : 0.87;
      this.targetZoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.targetZoom * factor));
    }, { passive: false });
  }

  getPinchDistance() {
    const pts = Array.from(this.activePointers.values());
    if (pts.length < 2) return 0;
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  }
}

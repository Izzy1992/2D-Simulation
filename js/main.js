import { TILE_SIZE } from './config.js';
import { PixelAssetLibrary } from './pixelSprites.js';
import { PHASE_MAPS } from './phaseMaps.js';
import { CollisionGrid } from './collisionGrid.js';
import { validateMap } from './mapValidator.js';
import { Camera } from './camera.js';
import { WorldRenderer } from './renderer.js';

const canvas = document.getElementById('game-canvas');
const assets = new PixelAssetLibrary();
const camera = new Camera(canvas);
const renderer = new WorldRenderer(canvas, assets);

let currentMap = null;
let currentGrid = null;
const keys = new Set();

// Manual test target with 12×8px ground hitbox for Camera-Follow & Y-sort testing (NO AI)
const testTarget = { px: 0, py: 0, speed: 92, halfW: 6, halfH: 4 };

function canOccupyHitbox(cx, cy) {
  const minX = Math.floor((cx - testTarget.halfW) / TILE_SIZE);
  const maxX = Math.floor((cx + testTarget.halfW - 0.01) / TILE_SIZE);
  const minY = Math.floor((cy - testTarget.halfH) / TILE_SIZE);
  const maxY = Math.floor((cy + testTarget.halfH - 0.01) / TILE_SIZE);
  for (let ty = minY; ty <= maxY; ty++) {
    for (let tx = minX; tx <= maxX; tx++) {
      if (!currentGrid.isWalkable(tx, ty)) return false;
    }
  }
  return true;
}

function loadPhase(phaseNum) {
  currentMap = PHASE_MAPS[phaseNum];
  currentGrid = new CollisionGrid(currentMap);
  renderer.bakeStaticLayers(currentMap, currentGrid);
  camera.setWorldSize(currentMap.width, currentMap.height);

  testTarget.px = (currentMap.spawnTile.x + 0.5) * TILE_SIZE;
  testTarget.py = (currentMap.spawnTile.y + 0.5) * TILE_SIZE;

  document.getElementById('phase-badge').textContent =
    `PHASE ${currentMap.phase} (${currentMap.width}×${currentMap.height})`;

  document.querySelectorAll('#phase-controls button').forEach((b) => {
    b.classList.toggle('active', Number(b.dataset.phase) === phaseNum);
  });

  const report = validateMap(currentMap, currentGrid);
  renderValidatorUI(report);
  console.log(`[MapValidator Phase ${phaseNum}]`, report);
}

function renderValidatorUI(report) {
  const summary = document.getElementById('validator-summary');
  const list = document.getElementById('validator-list');
  summary.innerHTML = `Phase ${report.phase} Overall: <span class="${report.passed ? 'tag-pass' : 'tag-fail'}">${report.passed ? 'PASS' : 'FAIL'}</span>`;
  list.innerHTML = '';
  for (const r of report.results) {
    const li = document.createElement('li');
    li.className = r.status.toLowerCase();
    li.innerHTML = `<span class="tag-${r.status.toLowerCase()}">[${r.status}]</span> <strong>${r.check}</strong><br/>${r.detail}`;
    list.appendChild(li);
  }
}

function updateTestTarget(dt) {
  let dx = 0;
  let dy = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) dy -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) dy += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) dx -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) dx += 1;
  if (dx === 0 && dy === 0) return;

  const len = Math.hypot(dx, dy);
  const stepX = (dx / len) * testTarget.speed * dt;
  const stepY = (dy / len) * testTarget.speed * dt;

  // Axis-separated sliding against 12×8px ground hitbox
  if (canOccupyHitbox(testTarget.px + stepX, testTarget.py)) testTarget.px += stepX;
  if (canOccupyHitbox(testTarget.px, testTarget.py + stepY)) testTarget.py += stepY;
}

window.addEventListener('keydown', (e) => keys.add(e.code));
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('resize', () => camera.fitToProperty());

document.querySelectorAll('#phase-controls button').forEach((btn) => {
  btn.addEventListener('click', () => loadPhase(Number(btn.dataset.phase)));
});

document.getElementById('btn-fit').addEventListener('click', () => camera.fitToProperty());
document.getElementById('btn-zoom-in').addEventListener('click', () => camera.stepZoom(1));
document.getElementById('btn-zoom-out').addEventListener('click', () => camera.stepZoom(-1));

document.getElementById('btn-follow').addEventListener('click', (e) => {
  camera.followTarget = camera.followTarget ? null : testTarget;
  e.target.classList.toggle('active', Boolean(camera.followTarget));
});

document.getElementById('btn-debug').addEventListener('click', (e) => {
  renderer.showDebug = !renderer.showDebug;
  e.target.classList.toggle('active', renderer.showDebug);
});

const drawer = document.getElementById('validator-drawer');
document.getElementById('btn-validator').addEventListener('click', () => drawer.classList.toggle('hidden'));
document.getElementById('btn-close-validator').addEventListener('click', () => drawer.classList.add('hidden'));

const hudBar = document.getElementById('hud-bar');
const btnExpand = document.getElementById('btn-expand');
document.getElementById('btn-collapse').addEventListener('click', () => {
  hudBar.classList.add('hidden');
  btnExpand.classList.remove('hidden');
});
btnExpand.addEventListener('click', () => {
  hudBar.classList.remove('hidden');
  btnExpand.classList.add('hidden');
});

loadPhase(4);

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  updateTestTarget(dt);
  camera.update(dt);
  renderer.render(currentMap, currentGrid, camera, testTarget, now / 1000);
  document.getElementById('zoom-label').textContent = `${camera.zoom.toFixed(2)}×`;

  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

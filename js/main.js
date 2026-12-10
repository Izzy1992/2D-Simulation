import { TILE_SIZE } from './config.js';
import { PixelAssetLibrary } from './pixelSprites.js';
import { CAST_ROSTER, CharacterSpriteBank } from './characterSprites.js';
import { PHASE_MAPS } from './phaseMaps.js';
import { CollisionGrid } from './collisionGrid.js';
import { validateMap } from './mapValidator.js';
import { Camera } from './camera.js';
import { WorldRenderer } from './renderer.js';

const canvas = document.getElementById('game-canvas');
const assets = new PixelAssetLibrary();
const charBank = new CharacterSpriteBank();
const camera = new Camera(canvas);
const renderer = new WorldRenderer(canvas, assets, charBank);

let currentMap = null;
let currentGrid = null;
let entities = [];
let selectedEntity = null;
let controllablePapa = null;
let activeTab = null;
let devMode = false;
const keys = new Set();

// Visual preview spawn tiles (strictly walkable tiles, NO autonomous AI yet)
const PREVIEW_SPOTS = {
  papa: { 1: [11, 12], 2: [18, 18], 3: [20, 21], 4: [20, 21] },
  mama: { 1: [13, 6], 2: [24, 16], 3: [26, 6], 4: [26, 6] },
  isaac: { 2: [7, 10], 3: [28, 23], 4: [26, 29] },
  hayyan: { 3: [47, 9], 4: [31, 29] },
  tamtam: { 3: [41, 22], 4: [43, 34] },
  ciken: { 4: [50, 35] },
  kwek_kwek: { 4: [56, 37] },
  atok: { 4: [26, 19] },
  atok_bas: { 4: [31, 19] },
  tokpa: { 4: [42, 19] },
  tokma: { 4: [28, 13] },
  mummy_ngah: { 4: [46, 19] },
  zaef: { 4: [49, 7] },
  alina: { 4: [42, 6] },
};

const PHASE_FUNDS_PREVIEW = { 1: 'RM 1,500', 2: 'RM 5,500', 3: 'RM 14,000', 4: 'RM 30,000' };

function canOccupyHitbox(cx, cy, halfW = 6, halfH = 4) {
  const minX = Math.floor((cx - halfW) / TILE_SIZE);
  const maxX = Math.floor((cx + halfW - 0.01) / TILE_SIZE);
  const minY = Math.floor((cy - halfH) / TILE_SIZE);
  const maxY = Math.floor((cy + halfH - 0.01) / TILE_SIZE);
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

  // Spawn visual cast for active phase (static idle preview; Papa is WASD-controllable)
  entities = CAST_ROSTER
    .filter((d) => d.minPhase <= phaseNum)
    .map((def, idx) => {
      const spot = (PREVIEW_SPOTS[def.id] && PREVIEW_SPOTS[def.id][phaseNum]) || [currentMap.spawnTile.x, currentMap.spawnTile.y];
      return {
        def,
        px: (spot[0] + 0.5) * TILE_SIZE,
        py: (spot[1] + 0.6) * TILE_SIZE,
        facing: 'down',
        isMoving: false,
        phaseOffset: idx * 0.7,
        bubble: def.id === 'mama' ? 'Jom makan!' : (def.id === 'isaac' ? 'Jom main!' : null),
        needs: { Energy: 85, Hunger: 78, Entertainment: 82, Social: 90 },
      };
    });

  controllablePapa = entities.find((e) => e.def.id === 'papa') || entities[0];
  selectedEntity = controllablePapa;

  document.getElementById('phase-badge').textContent = `P${currentMap.phase} (${currentMap.width}×${currentMap.height})`;
  document.getElementById('funds-pill').textContent = PHASE_FUNDS_PREVIEW[phaseNum];
  document.querySelectorAll('#phase-controls button').forEach((b) => {
    b.classList.toggle('active', Number(b.dataset.phase) === phaseNum);
  });

  const report = validateMap(currentMap, currentGrid);
  renderValidatorUI(report);
  if (activeTab) renderDrawer(activeTab);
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

function renderDrawer(tab) {
  const drawer = document.getElementById('side-drawer');
  const title = document.getElementById('drawer-title');
  const body = document.getElementById('drawer-body');
  drawer.classList.remove('hidden');
  title.textContent = tab.toUpperCase();

  if (tab === 'family') {
    body.innerHTML = entities.map((e) => `
      <div class="roster-card ${selectedEntity === e ? 'selected' : ''}" data-id="${e.def.id}">
        <div><strong>${e.def.name}</strong> (${e.def.age}y)<br/><small>${e.def.role}</small></div>
        <span class="stat-pill">${e.def.visitor ? 'Visitor' : 'Home'}</span>
      </div>
    `).join('');
    body.querySelectorAll('.roster-card').forEach((card) => {
      card.addEventListener('click', () => {
        const target = entities.find((e) => e.def.id === card.dataset.id);
        if (target) {
          selectedEntity = target;
          camera.x = target.px;
          camera.y = target.py;
          renderDrawer('family');
        }
      });
    });
  } else if (tab === 'needs') {
    const ent = selectedEntity || controllablePapa;
    body.innerHTML = `<p style="margin-bottom:8px"><strong>${ent.def.name}</strong> — ${ent.def.role}</p>` +
      Object.entries(ent.needs).map(([k, v]) => `
        <div class="need-row">
          <div>${k}: <strong>${v}%</strong></div>
          <div class="need-bar-bg"><div class="need-bar-fill" style="width:${v}%"></div></div>
        </div>
      `).join('');
  } else if (tab === 'activities') {
    body.innerHTML = `<p><strong>Active Phase ${currentMap.phase}:</strong> ${currentMap.name}</p>
      <p style="margin-top:6px">Use <strong>WASD / Arrow Keys</strong> to walk Papa around the house and test doorway &amp; furniture collisions. Autonomous daily routines &amp; Utility AI will be activated in Milestone 4.</p>`;
  } else if (tab === 'inventory') {
    body.innerHTML = `<p><strong>Household Assets (Phase ${currentMap.phase})</strong></p>
      <p style="margin-top:6px">Rooms &amp; Zones: ${currentMap.zones.length}<br/>Furniture &amp; Facilities: ${currentMap.furniture.length}</p>`;
  } else if (tab === 'settings') {
    body.innerHTML = `
      <div class="setting-row">
        <span>Developer Debug Mode (P1–P4, GRID, AUDIT)</span>
        <button id="toggle-dev-mode" class="ui-btn ${devMode ? 'active' : ''}">${devMode ? 'ON' : 'OFF'}</button>
      </div>
      <div class="setting-row">
        <span>Pixel-Perfect Nearest-Neighbor</span>
        <span class="stat-pill">LOCKED</span>
      </div>`;
    document.getElementById('toggle-dev-mode').addEventListener('click', () => {
      devMode = !devMode;
      document.getElementById('dev-bar').classList.toggle('hidden', !devMode);
      renderDrawer('settings');
    });
  }
}

function updateControllablePapa(dt) {
  if (!controllablePapa) return;
  let dx = 0;
  let dy = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) dy -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) dy += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) dx -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) dx += 1;

  if (dx === 0 && dy === 0) {
    controllablePapa.isMoving = false;
    return;
  }

  controllablePapa.isMoving = true;
  if (Math.abs(dx) >= Math.abs(dy)) controllablePapa.facing = dx < 0 ? 'left' : 'right';
  else controllablePapa.facing = dy < 0 ? 'up' : 'down';

  const len = Math.hypot(dx, dy);
  const speed = 92;
  const stepX = (dx / len) * speed * dt;
  const stepY = (dy / len) * speed * dt;
  if (canOccupyHitbox(controllablePapa.px + stepX, controllablePapa.py)) controllablePapa.px += stepX;
  if (canOccupyHitbox(controllablePapa.px, controllablePapa.py + stepY)) controllablePapa.py += stepY;
}

// Event Bindings
window.addEventListener('keydown', (e) => keys.add(e.code));
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('resize', () => camera.fitToProperty());

document.querySelectorAll('#hud-dock .dock-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;
    if (activeTab === tab) {
      activeTab = null;
      document.getElementById('side-drawer').classList.add('hidden');
      btn.classList.remove('active');
    } else {
      activeTab = tab;
      document.querySelectorAll('#hud-dock .dock-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
      renderDrawer(tab);
    }
  });
});

document.getElementById('btn-close-drawer').addEventListener('click', () => {
  activeTab = null;
  document.getElementById('side-drawer').classList.add('hidden');
  document.querySelectorAll('#hud-dock .dock-btn').forEach((b) => b.classList.remove('active'));
});

document.querySelectorAll('.speed-section button').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.speed-section button').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

document.querySelectorAll('#phase-controls button').forEach((btn) => {
  btn.addEventListener('click', () => loadPhase(Number(btn.dataset.phase)));
});

document.getElementById('btn-fit').addEventListener('click', () => camera.fitToProperty());
document.getElementById('btn-zoom-in').addEventListener('click', () => camera.stepZoom(1));
document.getElementById('btn-zoom-out').addEventListener('click', () => camera.stepZoom(-1));

document.getElementById('btn-follow').addEventListener('click', (e) => {
  camera.followTarget = camera.followTarget ? null : selectedEntity;
  e.target.classList.toggle('active', Boolean(camera.followTarget));
});

document.getElementById('btn-debug').addEventListener('click', (e) => {
  renderer.showDebug = !renderer.showDebug;
  e.target.classList.toggle('active', renderer.showDebug);
});

const valDrawer = document.getElementById('validator-drawer');
document.getElementById('btn-validator').addEventListener('click', () => valDrawer.classList.toggle('hidden'));
document.getElementById('btn-close-validator').addEventListener('click', () => valDrawer.classList.add('hidden'));

const hudTop = document.getElementById('hud-top');
const hudDock = document.getElementById('hud-dock');
const btnExpand = document.getElementById('btn-expand');
document.getElementById('btn-collapse').addEventListener('click', () => {
  hudTop.classList.add('hidden');
  hudDock.classList.add('hidden');
  btnExpand.classList.remove('hidden');
});
btnExpand.addEventListener('click', () => {
  hudTop.classList.remove('hidden');
  hudDock.classList.remove('hidden');
  btnExpand.classList.add('hidden');
});

loadPhase(4);

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  updateControllablePapa(dt);
  camera.update(dt);
  renderer.render(currentMap, currentGrid, camera, entities, selectedEntity, now / 1000);
  document.getElementById('zoom-label').textContent = `${camera.zoom.toFixed(1)}×`;

  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

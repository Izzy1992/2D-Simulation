import { PALETTE } from './config.js';

function createCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  return { canvas: c, ctx };
}

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

function outlinedBox(ctx, x, y, w, h, fill, hi, sh) {
  px(ctx, x, y, w, h, PALETTE.outline);
  px(ctx, x + 1, y + 1, w - 2, h - 2, fill);
  if (hi) px(ctx, x + 1, y + 1, w - 2, 1, hi);
  if (sh) px(ctx, x + 1, y + h - 2, w - 2, 1, sh);
}

/**
 * Authoritative 14-Entity Family & Animal Roster (11 Humans + 3 Animals).
 * Preserves exact identities, ages, relationships, glasses & hijabs.
 */
export const CAST_ROSTER = [
  // Core Household
  { id: 'papa', name: 'Papa', age: 34, role: 'Father • IT Executive', kind: 'human', size: 'adult', minPhase: 1, skin: '#efc198', hair: '#242026', shirt: '#3f72af', pants: '#2b313d', glasses: true, hijab: false },
  { id: 'mama', name: 'Mama', age: 31, role: 'Mother • Admin Officer', kind: 'human', size: 'adult', minPhase: 1, skin: '#f2c7a2', hair: '#2b2428', shirt: '#d97b93', pants: '#4a3f52', glasses: false, hijab: '#c45e78' },
  { id: 'isaac', name: 'Isaac', age: 6, role: 'Older Son', kind: 'human', size: 'child', minPhase: 2, skin: '#f2c8a2', hair: '#262126', shirt: '#4ea3d9', pants: '#2f455c', glasses: false, hijab: false },
  { id: 'hayyan', name: 'Hayyan', age: 4, role: 'Younger Son', kind: 'human', size: 'young', minPhase: 3, skin: '#f3caa6', hair: '#2b2429', shirt: '#5bbf6c', pants: '#3b4a3e', glasses: false, hijab: false },
  // Household Animals
  { id: 'tamtam', name: 'Tamtam', age: 2, role: 'Household Cat', kind: 'cat', minPhase: 3, fur: '#e08e45', accent: '#f7dec3' },
  { id: 'ciken', name: 'Ciken', age: 1, role: 'Household Chicken', kind: 'chicken', minPhase: 4, fur: '#f5efe6', accent: '#d94c4c' },
  { id: 'kwek_kwek', name: 'Kwek Kwek', age: 1, role: 'Household Duck', kind: 'duck', minPhase: 4, fur: '#fff9eb', accent: '#f09c35' },
  // Extended Family (Phase 4 Weekend Visitors)
  { id: 'atok', name: 'Atok', age: 55, role: "Papa's Mother • Grandmother", kind: 'human', size: 'adult', minPhase: 4, visitor: true, skin: '#e8ba92', hair: '#a8a8b2', shirt: '#7d6aa8', pants: '#453b59', glasses: false, hijab: '#9b88c4' },
  { id: 'atok_bas', name: 'Atok Bas', age: 57, role: "Papa's Father • Grandfather", kind: 'human', size: 'adult', minPhase: 4, visitor: true, skin: '#e3b28a', hair: '#b8bcc4', shirt: '#568273', pants: '#353b3d', glasses: false, hijab: false },
  { id: 'tokpa', name: 'TokPa', age: 65, role: "Mama's Father • Grandfather", kind: 'human', size: 'adult', minPhase: 4, visitor: true, skin: '#e0b088', hair: '#cfd4dc', shirt: '#8c6d4f', pants: '#3b332c', glasses: false, hijab: false },
  { id: 'tokma', name: 'Tokma', age: 63, role: "Mama's Mother • Grandmother", kind: 'human', size: 'adult', minPhase: 4, visitor: true, skin: '#ebbda0', hair: '#c4c7cf', shirt: '#5a9483', pants: '#365249', glasses: false, hijab: '#7bb5a4' },
  { id: 'mummy_ngah', name: 'Mummy Ngah', age: 31, role: 'Aunt', kind: 'human', size: 'adult', minPhase: 4, visitor: true, skin: '#f0c49e', hair: '#2a2226', shirt: '#d9904c', pants: '#4f3a2a', glasses: false, hijab: '#e8aa6b' },
  { id: 'zaef', name: 'Zaef', age: 7, role: 'Cousin', kind: 'human', size: 'child', minPhase: 4, visitor: true, skin: '#ecc098', hair: '#242024', shirt: '#e05a5a', pants: '#2f3a4a', glasses: false, hijab: false },
  { id: 'alina', name: 'Alina', age: 5, role: 'Cousin', kind: 'human', size: 'young', minPhase: 4, visitor: true, skin: '#f2c8a4', hair: '#2c2228', shirt: '#f0c441', pants: '#7a4d6e', glasses: false, hijab: false },
];

export class CharacterSpriteBank {
  constructor() {
    this.sprites = {};
    for (const def of CAST_ROSTER) {
      this.sprites[def.id] = def.kind === 'human'
        ? this.bakeHumanSet(def)
        : this.bakeAnimalSet(def);
    }
  }

  bakeHumanSet(def) {
    const dirs = ['down', 'up', 'left', 'right'];
    const set = { walk: {}, idle: {}, sit: null, sleep: null };
    for (const d of dirs) {
      set.idle[d] = this.drawHumanFrame(def, d, 0, 'idle');
      set.walk[d] = [
        this.drawHumanFrame(def, d, -1, 'walk'),
        this.drawHumanFrame(def, d, 0, 'idle'),
        this.drawHumanFrame(def, d, 1, 'walk'),
        this.drawHumanFrame(def, d, 0, 'idle'),
      ];
    }
    set.sit = this.drawHumanFrame(def, 'down', 0, 'sit');
    set.sleep = this.drawHumanFrame(def, 'down', 0, 'sleep');
    return set;
  }

  drawHumanFrame(def, dir, stride, pose) {
    const { canvas, ctx } = createCanvas(16, 24);
    const yOff = def.size === 'young' ? 3 : def.size === 'child' ? 2 : 0;

    // Legs (skip if sleeping)
    if (pose !== 'sleep') {
      const legH = pose === 'sit' ? 3 : 5;
      const lY = 18 + (stride < 0 ? -1 : 0);
      const rY = 18 + (stride > 0 ? -1 : 0);
      outlinedBox(ctx, 4, lY, 4, legH, def.pants, null, '#18181e');
      outlinedBox(ctx, 8, rY, 4, legH, def.pants, null, '#18181e');
    }

    // Torso / Shirt
    const bodyY = 11 + yOff;
    const bodyH = Math.max(5, 7 - Math.floor(yOff / 2));
    outlinedBox(ctx, 3, bodyY, 10, bodyH, def.shirt, null, null);
    // Arms
    outlinedBox(ctx, 1, bodyY + 1, 3, 4, def.shirt, null, null);
    outlinedBox(ctx, 12, bodyY + 1, 3, 4, def.shirt, null, null);

    // Chibi Head (1:1 ratio, 1px outline)
    const headY = 1 + yOff;
    outlinedBox(ctx, 3, headY, 10, 10, def.skin, null, null);

    // Hijab or Hair
    if (def.hijab) {
      outlinedBox(ctx, 2, headY - 1, 12, 11, def.hijab, null, null);
      if (dir !== 'up') {
        px(ctx, 4, headY + 3, 8, 6, def.skin);
      }
      // Hijab drape onto shoulders
      px(ctx, 3, bodyY, 10, 2, def.hijab);
    } else {
      px(ctx, 3, headY, 10, 4, def.hair);
      if (dir === 'up') px(ctx, 3, headY, 10, 9, def.hair);
      if (dir === 'left') px(ctx, 9, headY + 3, 4, 4, def.hair);
      if (dir === 'right') px(ctx, 3, headY + 3, 4, 4, def.hair);
    }

    // Eyes & Glasses (when facing front or side)
    if (dir === 'down') {
      if (pose === 'sleep') {
        px(ctx, 5, headY + 6, 2, 1, PALETTE.outline);
        px(ctx, 9, headY + 6, 2, 1, PALETTE.outline);
      } else {
        px(ctx, 5, headY + 5, 2, 2, PALETTE.outline);
        px(ctx, 9, headY + 5, 2, 2, PALETTE.outline);
      }
      if (def.glasses) {
        px(ctx, 4, headY + 5, 3, 2, PALETTE.outline);
        px(ctx, 9, headY + 5, 3, 2, PALETTE.outline);
        px(ctx, 7, headY + 5, 2, 1, PALETTE.outline);
        px(ctx, 5, headY + 5, 1, 1, '#a8e0ff');
        px(ctx, 10, headY + 5, 1, 1, '#a8e0ff');
      }
    } else if (dir === 'left') {
      px(ctx, 5, headY + 5, 2, 2, PALETTE.outline);
    } else if (dir === 'right') {
      px(ctx, 9, headY + 5, 2, 2, PALETTE.outline);
    }

    return canvas;
  }

  bakeAnimalSet(def) {
    const f0 = this.drawAnimalFrame(def, 0);
    const f1 = this.drawAnimalFrame(def, 1);
    return {
      idle: { down: f0, up: f0, left: f0, right: f0 },
      walk: { down: [f0, f1], up: [f0, f1], left: [f0, f1], right: [f0, f1] },
    };
  }

  drawAnimalFrame(def, step) {
    const { canvas, ctx } = createCanvas(16, 16);
    if (def.kind === 'cat') {
      outlinedBox(ctx, 3, 6, 10, 7, def.fur, null, null);
      outlinedBox(ctx, 4, 2, 8, 6, def.fur, null, null);
      px(ctx, 4, 1, 2, 2, def.fur); // ears
      px(ctx, 10, 1, 2, 2, def.fur);
      px(ctx, 6, 4, 1, 1, PALETTE.outline);
      px(ctx, 9, 4, 1, 1, PALETTE.outline);
      px(ctx, 12, 7 + step, 3, 2, def.fur); // tail
      px(ctx, 5, 12 + step, 2, 2, def.accent);
      px(ctx, 9, 12 - step, 2, 2, def.accent);
    } else if (def.kind === 'chicken') {
      outlinedBox(ctx, 4, 6, 8, 6, def.fur, '#ffffff', '#d9d2c5');
      outlinedBox(ctx, 5, 3, 6, 5, def.fur, '#ffffff', null);
      px(ctx, 7, 1, 2, 2, def.accent); // comb
      px(ctx, 10, 5, 2, 2, '#f0a835'); // beak
      px(ctx, 6, 12 + step, 1, 3, '#f0a835');
      px(ctx, 9, 12 - step, 1, 3, '#f0a835');
    } else if (def.kind === 'duck') {
      outlinedBox(ctx, 3, 7, 10, 6, def.fur, '#ffffff', '#e6dec8');
      outlinedBox(ctx, 4, 3, 6, 5, def.fur, '#ffffff', null);
      px(ctx, 9, 5, 3, 2, def.accent); // orange bill
      px(ctx, 6, 4, 1, 1, PALETTE.outline);
      px(ctx, 5, 12 + step, 2, 2, def.accent);
      px(ctx, 9, 12 - step, 2, 2, def.accent);
    }
    return canvas;
  }
}

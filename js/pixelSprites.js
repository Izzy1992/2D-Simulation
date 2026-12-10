import { TILE_SIZE, PALETTE } from './config.js';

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
  if (hi) px(ctx, x + 1, y + 1, w - 2, 2, hi);
  if (sh) px(ctx, x + 1, y + h - 3, w - 2, 2, sh);
}

export class PixelAssetLibrary {
  constructor() {
    this.tiles = {};
    this.props = {};
    this.characters = {};
    this.buildAll();
  }

  buildAll() {
    this.buildTiles();
    this.buildProps();
    this.buildTestCharacter();
  }

  makeTile(drawFn) {
    const { canvas, ctx } = createCanvas(TILE_SIZE, TILE_SIZE);
    drawFn(ctx);
    return canvas;
  }

  makeProp(wTiles, hTiles, drawFn) {
    const w = wTiles * TILE_SIZE;
    const h = hTiles * TILE_SIZE;
    const { canvas, ctx } = createCanvas(w, h);
    drawFn(ctx, w, h);
    return canvas;
  }

  buildTiles() {
    this.tiles.grass = this.makeTile((ctx) => {
      px(ctx, 0, 0, 16, 16, PALETTE.grassA);
      px(ctx, 2, 3, 2, 1, PALETTE.grassB);
      px(ctx, 11, 10, 2, 1, PALETTE.grassB);
      px(ctx, 5, 12, 1, 2, PALETTE.grassTuft);
      px(ctx, 6, 13, 1, 1, PALETTE.grassTuft);
      px(ctx, 12, 4, 1, 2, PALETTE.grassTuft);
    });

    this.tiles.grassFlower = this.makeTile((ctx) => {
      ctx.drawImage(this.tiles.grass, 0, 0);
      px(ctx, 3, 5, 2, 2, '#f2c94c');
      px(ctx, 4, 6, 1, 1, '#ffffff');
      px(ctx, 10, 11, 2, 2, '#eb6b82');
    });

    this.tiles.stone = this.makeTile((ctx) => {
      px(ctx, 0, 0, 16, 16, PALETTE.stoneA);
      px(ctx, 0, 7, 16, 1, PALETTE.stoneEdge);
      px(ctx, 0, 15, 16, 1, PALETTE.stoneEdge);
      px(ctx, 7, 0, 1, 7, PALETTE.stoneEdge);
      px(ctx, 15, 8, 1, 7, PALETTE.stoneEdge);
      px(ctx, 2, 2, 4, 3, PALETTE.stoneB);
      px(ctx, 9, 10, 5, 3, PALETTE.stoneB);
    });

    const makeWood = (a, b, seam) => this.makeTile((ctx) => {
      px(ctx, 0, 0, 16, 16, a);
      for (let y = 0; y < 16; y += 4) {
        px(ctx, 0, y + 3, 16, 1, seam);
        px(ctx, (y * 3) % 12, y, 6, 2, b);
      }
      px(ctx, 8, 0, 1, 4, seam);
      px(ctx, 3, 4, 1, 4, seam);
      px(ctx, 12, 8, 1, 4, seam);
      px(ctx, 6, 12, 1, 4, seam);
    });

    this.tiles.woodOak = makeWood(PALETTE.woodOakA, PALETTE.woodOakB, '#8a5d36');
    this.tiles.woodMaple = makeWood(PALETTE.woodMapleA, PALETTE.woodMapleB, '#a98356');
    this.tiles.woodAsh = makeWood(PALETTE.woodAshA, PALETTE.woodAshB, '#8f7d65');
    this.tiles.woodDeck = makeWood(PALETTE.woodDeckA, PALETTE.woodDeckB, '#6c4121');

    this.tiles.tileCream = this.makeTile((ctx) => {
      px(ctx, 0, 0, 16, 16, PALETTE.tileCreamA);
      px(ctx, 0, 0, 8, 8, PALETTE.tileCreamB);
      px(ctx, 8, 8, 8, 8, PALETTE.tileCreamB);
      px(ctx, 0, 15, 16, 1, '#c4bcab');
      px(ctx, 15, 0, 1, 16, '#c4bcab');
    });

    this.tiles.tileBath = this.makeTile((ctx) => {
      px(ctx, 0, 0, 16, 16, PALETTE.tileBathA);
      px(ctx, 0, 0, 8, 8, PALETTE.tileBathB);
      px(ctx, 8, 8, 8, 8, PALETTE.tileBathB);
      px(ctx, 0, 15, 16, 1, '#8fb2c9');
      px(ctx, 15, 0, 1, 16, '#8fb2c9');
    });

    this.tiles.cork = this.makeTile((ctx) => {
      px(ctx, 0, 0, 16, 16, PALETTE.corkA);
      px(ctx, 2, 2, 2, 2, PALETTE.corkB);
      px(ctx, 10, 6, 2, 2, PALETTE.corkB);
      px(ctx, 5, 12, 2, 2, PALETTE.corkB);
      px(ctx, 0, 15, 16, 1, '#b89466');
    });

    this.tiles.sand = this.makeTile((ctx) => {
      px(ctx, 0, 0, 16, 16, PALETTE.sandA);
      px(ctx, 3, 4, 2, 1, PALETTE.sandB);
      px(ctx, 11, 9, 2, 1, PALETTE.sandB);
      px(ctx, 6, 13, 3, 1, PALETTE.sandB);
    });

    this.tiles.water = this.makeTile((ctx) => {
      px(ctx, 0, 0, 16, 16, PALETTE.waterA);
      px(ctx, 2, 4, 5, 1, PALETTE.waterB);
      px(ctx, 9, 11, 5, 1, PALETTE.waterB);
    });

    this.tiles.pond = this.makeTile((ctx) => {
      px(ctx, 0, 0, 16, 16, PALETTE.pondA);
      px(ctx, 3, 5, 4, 2, PALETTE.pondB);
      px(ctx, 10, 10, 3, 2, '#53a653');
    });

    this.tiles.fence = this.makeTile((ctx) => {
      ctx.drawImage(this.tiles.grass, 0, 0);
      outlinedBox(ctx, 2, 3, 12, 10, '#a87648', '#c69262', '#734d2c');
      px(ctx, 7, 4, 2, 8, '#734d2c');
    });
  }

  buildProps() {
    this.props.doubleBed = this.makeProp(3, 3, (ctx, w, h) => {
      outlinedBox(ctx, 2, 2, w - 4, h - 4, '#7d4f2d', '#a36b42', '#52321b');
      outlinedBox(ctx, 4, 6, w - 8, h - 10, '#f3efe6', '#ffffff', '#d8d2c5');
      outlinedBox(ctx, 6, 8, 16, 9, '#ffffff', '#ffffff', '#d6dde6');
      outlinedBox(ctx, 26, 8, 16, 9, '#ffffff', '#ffffff', '#d6dde6');
      outlinedBox(ctx, 4, 20, w - 8, h - 24, '#5e88b5', '#78a3d1', '#42658a');
    });

    this.props.singleBed = this.makeProp(2, 3, (ctx, w, h) => {
      outlinedBox(ctx, 2, 2, w - 4, h - 4, '#8d5b34', '#b0764a', '#5c391e');
      outlinedBox(ctx, 4, 6, w - 8, h - 10, '#f7f4ec', '#ffffff', '#dad3c4');
      outlinedBox(ctx, 7, 8, w - 14, 8, '#ffffff', '#ffffff', '#d6dde6');
      outlinedBox(ctx, 4, 20, w - 8, h - 24, '#e07a5f', '#f0957d', '#b85c44');
    });

    this.props.babyCrib = this.makeProp(2, 2, (ctx, w, h) => {
      outlinedBox(ctx, 2, 2, w - 4, h - 4, '#f0e2c8', '#fff5e4', '#c9b492');
      outlinedBox(ctx, 5, 5, w - 10, h - 10, '#b8dcf0', '#d4ecfa', '#8eb8cf');
      for (let x = 5; x < w - 5; x += 4) px(ctx, x, 2, 1, h - 4, '#8c7656');
    });

    this.props.wardrobe = this.makeProp(3, 2, (ctx, w, h) => {
      outlinedBox(ctx, 1, 2, w - 2, h - 4, '#8a5a36', '#ad764d', '#5c391f');
      px(ctx, w / 2, 4, 1, h - 8, PALETTE.outline);
      px(ctx, w / 2 - 4, h / 2, 2, 4, '#e5c158');
      px(ctx, w / 2 + 3, h / 2, 2, 4, '#e5c158');
    });

    this.props.dresser = this.makeProp(2, 1, (ctx, w, h) => {
      outlinedBox(ctx, 1, 1, w - 2, h - 2, '#9e6b43', '#bf885c', '#6e472a');
      px(ctx, 6, 7, 4, 2, '#e5c158');
      px(ctx, w - 10, 7, 4, 2, '#e5c158');
    });

    this.props.toyStorage = this.makeProp(3, 1, (ctx, w, h) => {
      outlinedBox(ctx, 1, 1, w - 2, h - 2, '#c98e52', '#e0a96e', '#8f5e30');
      px(ctx, 5, 4, 8, 8, '#e35d5b');
      px(ctx, 19, 4, 8, 8, '#4ea3d9');
      px(ctx, 33, 4, 8, 8, '#5bbf6c');
    });

    this.props.shower = this.makeProp(2, 3, (ctx, w, h) => {
      outlinedBox(ctx, 1, 1, w - 2, h - 2, '#eaf6fc', '#ffffff', '#b5d4e6');
      outlinedBox(ctx, 4, 5, w - 8, h - 10, '#8ad2f0', '#b8e8fc', '#5aa8cc');
      px(ctx, w / 2 - 2, 3, 4, 3, '#7b8794');
    });

    this.props.toilet = this.makeProp(1, 2, (ctx, w, h) => {
      outlinedBox(ctx, 2, 2, w - 4, 10, '#f4f7f9', '#ffffff', '#cbd6de');
      outlinedBox(ctx, 3, 12, w - 6, 16, '#ffffff', '#ffffff', '#d0dbe3');
      px(ctx, 5, 16, 6, 8, '#9fd4ed');
    });

    this.props.basin = this.makeProp(3, 2, (ctx, w, h) => {
      outlinedBox(ctx, 1, 2, w - 2, h - 4, '#d9e3ea', '#f0f5f8', '#a3b3bf');
      outlinedBox(ctx, 6, 7, 14, 12, '#ffffff', '#ffffff', '#b6d8eb');
      outlinedBox(ctx, 28, 7, 14, 12, '#ffffff', '#ffffff', '#b6d8eb');
      px(ctx, 12, 5, 2, 3, '#6e7a85');
      px(ctx, 34, 5, 2, 3, '#6e7a85');
    });

    this.props.wfhDesk = this.makeProp(3, 2, (ctx, w, h) => {
      outlinedBox(ctx, 1, 4, w - 2, h - 6, '#b88352', '#d49d6a', '#825731');
      outlinedBox(ctx, 6, 2, 16, 12, '#2c303a', '#484f5e', '#1a1c22');
      px(ctx, 8, 4, 12, 8, '#58b4e8');
      outlinedBox(ctx, 25, 2, 16, 12, '#2c303a', '#484f5e', '#1a1c22');
      px(ctx, 27, 4, 12, 8, '#7ad696');
      px(ctx, 16, 17, 16, 4, '#3a3f4a');
    });

    this.props.studyDesk = this.makeProp(3, 2, (ctx, w, h) => {
      outlinedBox(ctx, 1, 3, w - 2, h - 5, '#c79663', '#deb07e', '#94693d');
      outlinedBox(ctx, 6, 8, 12, 10, '#f7f3e8', '#ffffff', '#d4ccb8');
      px(ctx, 26, 7, 10, 4, '#4c88c4');
    });

    this.props.chair = this.makeProp(1, 1, (ctx, w, h) => {
      outlinedBox(ctx, 2, 2, w - 4, h - 4, '#7d5638', '#9e704c', '#543722');
    });

    this.props.chairRow = this.makeProp(4, 1, (ctx) => {
      for (let i = 0; i < 4; i++) {
        outlinedBox(ctx, i * 16 + 3, 3, 10, 10, '#855836', '#a8744c', '#593920');
      }
    });

    this.props.benchRow = this.makeProp(4, 1, (ctx, w) => {
      outlinedBox(ctx, 2, 4, w - 4, 8, '#945b30', '#b37546', '#613819');
    });

    this.props.kitchenCounter = this.makeProp(6, 2, (ctx, w, h) => {
      outlinedBox(ctx, 1, 2, w - 2, h - 4, '#e3dcd0', '#f5f1e8', '#b8afa0');
      outlinedBox(ctx, 32, 5, 22, 18, '#3d424d', '#575d6b', '#22252b');
      px(ctx, 35, 8, 6, 5, '#18181e');
      px(ctx, 45, 8, 6, 5, '#18181e');
      px(ctx, 35, 15, 6, 5, '#18181e');
      px(ctx, 45, 15, 6, 5, '#18181e');
      outlinedBox(ctx, 64, 6, 20, 16, '#9eb3c2', '#c8d7e2', '#6d808f');
      px(ctx, 73, 4, 2, 4, '#525f69');
    });

    this.props.fridge = this.makeProp(2, 2, (ctx, w, h) => {
      outlinedBox(ctx, 2, 1, w - 4, h - 2, '#d5dee6', '#eef4f8', '#a3b1bd');
      px(ctx, 2, 14, w - 4, 1, '#7c8a96');
      px(ctx, w - 7, 6, 2, 6, '#6e7c87');
      px(ctx, w - 7, 18, 2, 8, '#6e7c87');
    });

    this.props.diningTable = this.makeProp(4, 3, (ctx, w, h) => {
      outlinedBox(ctx, 2, 4, w - 4, h - 8, '#a66b3c', '#c78854', '#704523');
      px(ctx, 8, h / 2 - 4, w - 16, 8, '#e8dec8');
      for (let x = 10; x < w - 12; x += 14) {
        outlinedBox(ctx, x, 7, 8, 6, '#ffffff', null, '#d0d7de');
        outlinedBox(ctx, x, h - 13, 8, 6, '#ffffff', null, '#d0d7de');
      }
    });

    this.props.sofa = this.makeProp(4, 2, (ctx, w, h) => {
      outlinedBox(ctx, 1, 2, w - 2, h - 4, '#c77d54', '#de9871', '#8f5232');
      for (let x = 6; x < w - 8; x += 14) {
        outlinedBox(ctx, x, 6, 12, h - 12, '#d9936a', '#ebad88', '#a86742');
      }
    });

    this.props.armchair = this.makeProp(1, 2, (ctx, w, h) => {
      outlinedBox(ctx, 1, 3, w - 2, h - 6, '#c77d54', '#de9871', '#8f5232');
    });

    this.props.tvConsole = this.makeProp(4, 2, (ctx, w, h) => {
      outlinedBox(ctx, 2, 10, w - 4, h - 12, '#734b2e', '#946542', '#4a2e1a');
      outlinedBox(ctx, 10, 2, w - 20, 14, '#22262e', '#3e4452', '#111317');
      px(ctx, 13, 5, w - 26, 8, '#4aa3d9');
    });

    this.props.trainTrack = this.makeProp(4, 3, (ctx, w, h) => {
      outlinedBox(ctx, 2, 2, w - 4, h - 4, '#79bd68', '#96d485', '#589449');
      ctx.strokeStyle = '#9c6838';
      ctx.lineWidth = 5;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.strokeStyle = '#d9b484';
      ctx.lineWidth = 2;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      outlinedBox(ctx, 14, 7, 10, 6, '#e04f4f', '#f57676', '#a32f2f');
      outlinedBox(ctx, 26, 7, 8, 6, '#4c8cd9', '#75aef2', '#2f619e');
    });

    this.props.slide = this.makeProp(3, 2, (ctx, w, h) => {
      outlinedBox(ctx, 2, 4, 10, h - 8, '#d9534f', '#f07571', '#9e3330');
      outlinedBox(ctx, 11, 6, w - 14, h - 12, '#f0c441', '#ffe073', '#bd9222');
      for (let y = 6; y < h - 6; y += 5) px(ctx, 4, y, 6, 2, '#f4f1ea');
    });

    this.props.swing = this.makeProp(4, 2, (ctx, w, h) => {
      px(ctx, 4, 4, w - 8, 4, '#c94c4c');
      outlinedBox(ctx, 2, 2, 4, h - 4, '#b83f3f', '#e06363', '#7a2222');
      outlinedBox(ctx, w - 6, 2, 4, h - 4, '#b83f3f', '#e06363', '#7a2222');
      px(ctx, 18, 6, 1, 14, '#3a3a42'); px(ctx, 26, 6, 1, 14, '#3a3a42');
      outlinedBox(ctx, 16, 19, 12, 5, '#4c8cd9', '#75aef2', '#2f619e');
      px(ctx, 36, 6, 1, 14, '#3a3a42'); px(ctx, 44, 6, 1, 14, '#3a3a42');
      outlinedBox(ctx, 34, 19, 12, 5, '#5bbf6c', '#82d991', '#3b8c49');
    });

    this.props.bbqGrill = this.makeProp(2, 1, (ctx, w, h) => {
      outlinedBox(ctx, 2, 1, w - 4, h - 2, '#2d313a', '#4c5261', '#181a1f');
      px(ctx, 6, 4, w - 12, 6, '#e8683a');
      px(ctx, 8, 5, 4, 2, '#ffd166');
      px(ctx, 18, 6, 5, 2, '#ffd166');
    });

    this.props.picnicTable = this.makeProp(4, 3, (ctx, w, h) => {
      outlinedBox(ctx, 4, 6, w - 8, h - 12, '#9e6236', '#bd7d4d', '#6e401e');
      for (let y = 12; y < h - 8; y += 6) px(ctx, 6, y, w - 12, 1, '#6e401e');
    });

    this.props.catHouse = this.makeProp(2, 2, (ctx, w, h) => {
      outlinedBox(ctx, 2, 6, w - 4, h - 8, '#d49d6a', '#ebd5b8', '#9c6b3f');
      outlinedBox(ctx, 1, 2, w - 2, 10, '#c75b4e', '#e07b6e', '#8f372d');
      outlinedBox(ctx, 10, 16, 12, 12, '#2a221e', null, null);
    });

    this.props.chickenCoop = this.makeProp(3, 2, (ctx, w, h) => {
      outlinedBox(ctx, 2, 7, w - 4, h - 9, '#b87d4b', '#d49a66', '#7d502b');
      outlinedBox(ctx, 1, 2, w - 2, 10, '#8f4738', '#b56351', '#5c281e');
      outlinedBox(ctx, 18, 16, 12, 12, '#2a221e', null, null);
    });

    this.props.familyCar = this.makeProp(3, 5, (ctx, w, h) => {
      outlinedBox(ctx, 4, 4, w - 8, h - 8, '#c9ced6', '#edf1f7', '#8b939e');
      outlinedBox(ctx, 8, 16, w - 16, 16, '#4f7ea8', '#78a8d1', '#315473');
      outlinedBox(ctx, 8, 48, w - 16, 12, '#4f7ea8', '#78a8d1', '#315473');
      px(ctx, 7, 5, 7, 3, '#ffe169');
      px(ctx, w - 14, 5, 7, 3, '#ffe169');
    });

    this.props.bicycle = this.makeProp(2, 1, (ctx) => {
      outlinedBox(ctx, 3, 4, 8, 8, '#323640', null, null);
      outlinedBox(ctx, 21, 4, 8, 8, '#323640', null, null);
      px(ctx, 8, 7, 16, 2, '#e04f4f');
    });

    this.props.clothesline = this.makeProp(3, 1, (ctx, w) => {
      px(ctx, 2, 7, w - 4, 2, '#5e5e69');
      outlinedBox(ctx, 6, 4, 8, 9, '#5ca8e6', '#8ac4f2', '#397ab0');
      outlinedBox(ctx, 18, 4, 8, 9, '#f08a9e', '#ffb3c2', '#bd5c70');
      outlinedBox(ctx, 32, 4, 8, 9, '#f2d06b', '#ffe594', '#ba9a3d');
    });

    this.props.tree = this.makeProp(2, 2, (ctx) => {
      outlinedBox(ctx, 12, 20, 8, 10, '#784c2c', '#99653f', '#4f2f18');
      outlinedBox(ctx, 3, 2, 26, 22, '#3d8f44', '#5eb862', '#26612b');
      px(ctx, 7, 6, 8, 5, '#73cc76');
    });
  }

  buildTestCharacter() {
    // Papa (16x24 chibi test target with glasses & 1px dark outline)
    const { canvas, ctx } = createCanvas(16, 24);
    outlinedBox(ctx, 3, 1, 10, 10, '#f0c49b', '#fad7b6', '#d6a478');
    px(ctx, 3, 1, 10, 4, '#242026');
    // Glasses
    px(ctx, 4, 6, 3, 2, '#18181e');
    px(ctx, 9, 6, 3, 2, '#18181e');
    px(ctx, 7, 6, 2, 1, '#18181e');
    px(ctx, 5, 6, 1, 1, '#a8dcfa');
    px(ctx, 10, 6, 1, 1, '#a8dcfa');
    // IT Executive casual shirt
    outlinedBox(ctx, 3, 11, 10, 7, '#3f72af', '#5c91cf', '#284d7a');
    outlinedBox(ctx, 4, 18, 4, 5, '#2c313d', null, '#181a21');
    outlinedBox(ctx, 8, 18, 4, 5, '#2c313d', null, '#181a21');
    this.characters.papa = canvas;
  }
}

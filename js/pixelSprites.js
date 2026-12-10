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
    this.decals = {};
    this.buildAll();
  }

  buildAll() {
    this.buildTiles();
    this.buildProps();
    this.buildDecals();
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
    // 3 rich grass variants for natural lawn variety
    this.tiles.grass0 = this.makeTile((ctx) => {
      px(ctx, 0, 0, 16, 16, PALETTE.grassA);
      px(ctx, 2, 3, 2, 1, PALETTE.grassHi);
      px(ctx, 11, 11, 2, 1, PALETTE.grassB);
      px(ctx, 5, 12, 1, 2, PALETTE.grassTuft);
      px(ctx, 6, 13, 1, 1, PALETTE.grassTuft);
    });

    this.tiles.grass1 = this.makeTile((ctx) => {
      px(ctx, 0, 0, 16, 16, PALETTE.grassA);
      px(ctx, 0, 0, 8, 8, PALETTE.grassB);
      px(ctx, 9, 4, 2, 1, PALETTE.grassHi);
      px(ctx, 12, 5, 1, 2, PALETTE.grassTuft);
      px(ctx, 3, 10, 1, 2, PALETTE.grassTuft);
      px(ctx, 4, 11, 1, 1, PALETTE.grassTuft);
    });

    this.tiles.grassFlower = this.makeTile((ctx) => {
      ctx.drawImage(this.tiles.grass0, 0, 0);
      // Tiny pixel flower cluster
      px(ctx, 3, 6, 3, 3, '#f7d354');
      px(ctx, 4, 7, 1, 1, '#fff8db');
      px(ctx, 4, 9, 1, 2, '#3d702a');
      px(ctx, 11, 4, 3, 3, '#f07890');
      px(ctx, 12, 5, 1, 1, '#ffe4ea');
    });

    this.tiles.grass = this.tiles.grass0;

    // Warm cobblestone / flagstone walkway
    this.tiles.stone = this.makeTile((ctx) => {
      px(ctx, 0, 0, 16, 16, PALETTE.stoneEdge);
      px(ctx, 1, 1, 6, 6, PALETTE.stoneA);
      px(ctx, 1, 1, 6, 1, PALETTE.stoneHi);
      px(ctx, 8, 1, 7, 6, PALETTE.stoneB);
      px(ctx, 8, 1, 7, 1, PALETTE.stoneA);
      px(ctx, 1, 8, 9, 7, PALETTE.stoneB);
      px(ctx, 1, 8, 9, 1, PALETTE.stoneHi);
      px(ctx, 11, 8, 4, 7, PALETTE.stoneA);
      px(ctx, 11, 8, 4, 1, PALETTE.stoneHi);
    });

    const makeWood = (a, b, seam) => this.makeTile((ctx) => {
      px(ctx, 0, 0, 16, 16, a);
      for (let y = 0; y < 16; y += 4) {
        px(ctx, 0, y + 3, 16, 1, seam);
        px(ctx, (y * 3) % 10, y + 1, 6, 1, b);
      }
      px(ctx, 8, 0, 1, 4, seam);
      px(ctx, 3, 4, 1, 4, seam);
      px(ctx, 12, 8, 1, 4, seam);
      px(ctx, 6, 12, 1, 4, seam);
    });

    this.tiles.woodOak = makeWood(PALETTE.woodOakA, PALETTE.woodOakB, PALETTE.woodOakSeam);
    this.tiles.woodMaple = makeWood(PALETTE.woodMapleA, PALETTE.woodMapleB, PALETTE.woodMapleSeam);
    this.tiles.woodAsh = makeWood(PALETTE.woodAshA, PALETTE.woodAshB, PALETTE.woodAshSeam);
    this.tiles.woodDeck = makeWood(PALETTE.woodDeckA, PALETTE.woodDeckB, PALETTE.woodDeckSeam);

    this.tiles.tileCream = this.makeTile((ctx) => {
      px(ctx, 0, 0, 16, 16, PALETTE.tileCreamA);
      px(ctx, 0, 0, 8, 8, PALETTE.tileCreamB);
      px(ctx, 8, 8, 8, 8, PALETTE.tileCreamB);
      px(ctx, 0, 15, 16, 1, PALETTE.tileCreamSeam);
      px(ctx, 15, 0, 1, 16, PALETTE.tileCreamSeam);
    });

    this.tiles.tileBath = this.makeTile((ctx) => {
      px(ctx, 0, 0, 16, 16, PALETTE.tileBathA);
      px(ctx, 0, 0, 8, 8, PALETTE.tileBathB);
      px(ctx, 8, 8, 8, 8, PALETTE.tileBathB);
      px(ctx, 0, 15, 16, 1, PALETTE.tileBathSeam);
      px(ctx, 15, 0, 1, 16, PALETTE.tileBathSeam);
    });

    this.tiles.cork = this.makeTile((ctx) => {
      px(ctx, 0, 0, 16, 16, PALETTE.corkA);
      px(ctx, 2, 2, 3, 2, PALETTE.corkB);
      px(ctx, 10, 6, 3, 2, PALETTE.corkB);
      px(ctx, 5, 12, 3, 2, PALETTE.corkB);
      px(ctx, 0, 15, 16, 1, '#bfa071');
    });

    this.tiles.sand = this.makeTile((ctx) => {
      px(ctx, 0, 0, 16, 16, PALETTE.sandA);
      px(ctx, 3, 4, 2, 1, PALETTE.sandB);
      px(ctx, 11, 9, 2, 1, PALETTE.sandB);
      px(ctx, 6, 13, 3, 1, '#f7e5b7');
    });

    this.tiles.water = this.makeTile((ctx) => {
      px(ctx, 0, 0, 16, 16, PALETTE.waterA);
      px(ctx, 1, 3, 6, 1, PALETTE.waterB);
      px(ctx, 8, 10, 6, 1, PALETTE.waterB);
      px(ctx, 3, 13, 4, 1, PALETTE.waterDeep);
    });

    this.tiles.pond = this.makeTile((ctx) => {
      px(ctx, 0, 0, 16, 16, PALETTE.pondA);
      px(ctx, 2, 5, 5, 2, PALETTE.pondB);
      px(ctx, 9, 11, 4, 2, PALETTE.pondB);
    });
  }

  buildProps() {
    // Master Double Bed (3x3) with headboard, quilted blanket, pillows & folded trim
    this.props.doubleBed = this.makeProp(3, 3, (ctx, w, h) => {
      outlinedBox(ctx, 2, 1, w - 4, 10, '#784a2a', '#9e6840', '#4f2f19');
      outlinedBox(ctx, 2, 9, w - 4, h - 11, '#8c5834', '#ad7247', '#59361d');
      outlinedBox(ctx, 4, 9, w - 8, h - 14, '#faf6ee', '#ffffff', '#dfd8ca');
      // Two fluffy pillows
      outlinedBox(ctx, 6, 10, 16, 9, '#ffffff', '#ffffff', '#d4dce6');
      outlinedBox(ctx, 26, 10, 16, 9, '#ffffff', '#ffffff', '#d4dce6');
      // Quilted duvet + folded top sheet
      outlinedBox(ctx, 4, 20, w - 8, 5, '#e8eef5', '#ffffff', '#c5d4e3');
      outlinedBox(ctx, 4, 24, w - 8, h - 29, '#4c7fb0', '#699ccf', '#345c82');
      px(ctx, 6, 30, w - 12, 1, '#3d6994');
      px(ctx, 6, 36, w - 12, 1, '#3d6994');
    });

    // Children's Single Bed (2x3)
    this.props.singleBed = this.makeProp(2, 3, (ctx, w, h) => {
      outlinedBox(ctx, 2, 1, w - 4, 9, '#8a5934', '#b0764a', '#59371d');
      outlinedBox(ctx, 2, 8, w - 4, h - 10, '#96633b', null, '#5e3a1f');
      outlinedBox(ctx, 4, 8, w - 8, h - 13, '#faf6ee', '#ffffff', '#dcd5c7');
      outlinedBox(ctx, 7, 10, w - 14, 8, '#ffffff', '#ffffff', '#d5dde6');
      outlinedBox(ctx, 4, 20, w - 8, 4, '#fff2eb', '#ffffff', '#e8cfc2');
      outlinedBox(ctx, 4, 23, w - 8, h - 28, '#e06d53', '#f28b74', '#b34b34');
      px(ctx, 6, 31, w - 12, 1, '#c2573f');
    });

    // Baby Crib (2x2)
    this.props.babyCrib = this.makeProp(2, 2, (ctx, w, h) => {
      outlinedBox(ctx, 2, 2, w - 4, h - 4, '#f2e4cc', '#fff7e8', '#c7b28f');
      outlinedBox(ctx, 5, 5, w - 10, h - 10, '#b8e0f5', '#d6f0fc', '#8cb9d1');
      outlinedBox(ctx, 8, 7, 16, 6, '#ffffff', null, '#d4e2eb');
      for (let x = 5; x < w - 5; x += 4) px(ctx, x, 2, 1, h - 4, '#8c7554');
    });

    // Wardrobe (3x2) with paneled doors & brass handles
    this.props.wardrobe = this.makeProp(3, 2, (ctx, w, h) => {
      outlinedBox(ctx, 1, 1, w - 2, h - 2, '#855533', '#ab744b', '#54331c');
      outlinedBox(ctx, 4, 5, 18, h - 10, '#96633e', '#b57e55', '#6e4527');
      outlinedBox(ctx, 26, 5, 18, h - 10, '#96633e', '#b57e55', '#6e4527');
      px(ctx, 19, 13, 2, 5, '#f0c954');
      px(ctx, 27, 13, 2, 5, '#f0c954');
    });

    // Dresser (2x1) with mirror frame
    this.props.dresser = this.makeProp(2, 1, (ctx, w, h) => {
      outlinedBox(ctx, 1, 1, w - 2, h - 2, '#9e6b43', '#c28b5f', '#6b4426');
      px(ctx, 6, 3, 20, 4, '#b8dff2');
      px(ctx, 6, 10, 5, 2, '#f0c954');
      px(ctx, w - 11, 10, 5, 2, '#f0c954');
    });

    // Colorful Toy Storage (3x1)
    this.props.toyStorage = this.makeProp(3, 1, (ctx, w, h) => {
      outlinedBox(ctx, 1, 1, w - 2, h - 2, '#c98e52', '#e3ad74', '#8f5d2d');
      outlinedBox(ctx, 4, 3, 10, 10, '#e35d5b', '#f58482', '#a83937');
      outlinedBox(ctx, 19, 3, 10, 10, '#4ea3d9', '#7bc2f0', '#2e74a3');
      outlinedBox(ctx, 34, 3, 10, 10, '#5bbf6c', '#85de95', '#398f48');
    });

    // Shower / Bathtub (2x3)
    this.props.shower = this.makeProp(2, 3, (ctx, w, h) => {
      outlinedBox(ctx, 1, 1, w - 2, h - 2, '#edf7fc', '#ffffff', '#b2d2e6');
      outlinedBox(ctx, 4, 6, w - 8, h - 11, '#78c9eb', '#a8e3fa', '#4fa0c4');
      px(ctx, 8, 12, 10, 2, '#ccf2ff');
      px(ctx, 12, 24, 8, 2, '#ccf2ff');
      outlinedBox(ctx, 12, 2, 8, 5, '#8a99a6', '#b8c6d1', '#5a6670');
    });

    // Toilet (1x2)
    this.props.toilet = this.makeProp(1, 2, (ctx, w) => {
      outlinedBox(ctx, 2, 2, w - 4, 10, '#f2f7fa', '#ffffff', '#c5d2db');
      px(ctx, 6, 5, 4, 2, '#8a99a6');
      outlinedBox(ctx, 2, 12, w - 4, 17, '#ffffff', '#ffffff', '#cbd8e0');
      outlinedBox(ctx, 4, 15, 8, 10, '#a3d7f0', null, '#7ab8d6');
    });

    // Double Wash Basin (3x2)
    this.props.basin = this.makeProp(3, 2, (ctx, w, h) => {
      outlinedBox(ctx, 1, 2, w - 2, h - 4, '#dce6ed', '#f5f9fc', '#a1b2bf');
      outlinedBox(ctx, 5, 7, 15, 13, '#ffffff', '#ffffff', '#b8d9eb');
      outlinedBox(ctx, 28, 7, 15, 13, '#ffffff', '#ffffff', '#b8d9eb');
      px(ctx, 11, 4, 3, 4, '#6e7e8a');
      px(ctx, 34, 4, 3, 4, '#6e7e8a');
    });

    // Papa's WFH Desk (3x2) with dual glowing monitors, keyboard & coffee mug
    this.props.wfhDesk = this.makeProp(3, 2, (ctx, w, h) => {
      outlinedBox(ctx, 1, 5, w - 2, h - 7, '#b5804f', '#d49d6a', '#7d522c');
      outlinedBox(ctx, 5, 2, 17, 13, '#2b2f3a', '#484f61', '#181a21');
      px(ctx, 7, 4, 13, 9, '#57b8ed');
      px(ctx, 8, 6, 7, 1, '#e8f7ff');
      px(ctx, 8, 9, 10, 1, '#b8e4fc');
      outlinedBox(ctx, 24, 2, 17, 13, '#2b2f3a', '#484f61', '#181a21');
      px(ctx, 26, 4, 13, 9, '#6ed48d');
      px(ctx, 28, 7, 9, 2, '#e6fff0');
      px(ctx, 14, 18, 18, 4, '#363b47');
      px(ctx, 36, 18, 4, 4, '#ffffff'); // coffee mug
      px(ctx, 37, 19, 2, 2, '#6b4226');
    });

    // Study Desk (3x2)
    this.props.studyDesk = this.makeProp(3, 2, (ctx, w, h) => {
      outlinedBox(ctx, 1, 3, w - 2, h - 5, '#c79461', '#e0af7c', '#8f6438');
      outlinedBox(ctx, 6, 7, 14, 11, '#faf6ed', '#ffffff', '#d6ceba');
      px(ctx, 8, 10, 10, 1, '#8c99a6');
      px(ctx, 8, 13, 8, 1, '#8c99a6');
      outlinedBox(ctx, 26, 6, 12, 6, '#4d88c4', '#72abde', '#2f5d8c');
    });

    // Chair (1x1)
    this.props.chair = this.makeProp(1, 1, (ctx, w, h) => {
      outlinedBox(ctx, 2, 2, w - 4, h - 4, '#4e596b', '#6d7b91', '#2f3642');
      px(ctx, 4, 4, 8, 6, '#627085');
    });

    // Dining Chair Row (4x1)
    this.props.chairRow = this.makeProp(4, 1, (ctx) => {
      for (let i = 0; i < 4; i++) {
        outlinedBox(ctx, i * 16 + 3, 2, 10, 11, '#8c5c36', '#b07a4f', '#59371d');
        px(ctx, i * 16 + 5, 5, 6, 5, '#d6b28b');
      }
    });

    // Picnic Bench Row (4x1)
    this.props.benchRow = this.makeProp(4, 1, (ctx, w) => {
      outlinedBox(ctx, 2, 4, w - 4, 8, '#965d32', '#b87949', '#613819');
      px(ctx, 4, 7, w - 8, 1, '#6e401e');
    });

    // Kitchen Counter + Stove + Sink + Cutting Board (6x2)
    this.props.kitchenCounter = this.makeProp(6, 2, (ctx, w, h) => {
      outlinedBox(ctx, 1, 2, w - 2, h - 4, '#ede6d8', '#faf6ed', '#bfb6a4');
      // Cutting board
      outlinedBox(ctx, 6, 7, 16, 14, '#c48d56', '#dea871', '#8a5d32');
      px(ctx, 10, 11, 5, 4, '#5bbf6c'); // veggies
      // 4-burner stove
      outlinedBox(ctx, 30, 5, 24, 19, '#393e4a', '#555c6e', '#202329');
      px(ctx, 33, 8, 7, 6, '#18181e');
      px(ctx, 44, 8, 7, 6, '#18181e');
      px(ctx, 33, 16, 7, 6, '#18181e');
      px(ctx, 44, 16, 7, 6, '#18181e');
      // Stainless sink
      outlinedBox(ctx, 62, 6, 22, 17, '#a5bac9', '#cfe0eb', '#6e8391');
      px(ctx, 72, 4, 2, 5, '#4b5963');
    });

    // Double Refrigerator (2x2)
    this.props.fridge = this.makeProp(2, 2, (ctx, w, h) => {
      outlinedBox(ctx, 2, 1, w - 4, h - 2, '#d8e2eb', '#f2f7fa', '#9fb0bf');
      px(ctx, 2, 14, w - 4, 1, '#7a8a99');
      px(ctx, w - 7, 5, 2, 7, '#647482');
      px(ctx, w - 7, 18, 2, 9, '#647482');
      // Tiny fridge magnet notes
      px(ctx, 6, 5, 4, 4, '#f2c94c');
      px(ctx, 12, 7, 4, 3, '#eb6b82');
    });

    // 8-Seat Dining Table (4x3) with runner, plates & serving dish
    this.props.diningTable = this.makeProp(4, 3, (ctx, w, h) => {
      outlinedBox(ctx, 2, 4, w - 4, h - 8, '#a66b3c', '#c98a55', '#6e4220');
      px(ctx, 6, h / 2 - 5, w - 12, 10, '#f2e8d5');
      px(ctx, 6, h / 2 - 5, w - 12, 1, '#d9534f');
      px(ctx, 6, h / 2 + 4, w - 12, 1, '#d9534f');
      // Center serving bowl
      outlinedBox(ctx, w / 2 - 6, h / 2 - 4, 12, 8, '#e8a848', '#ffd073', '#a86e20');
      for (let i = 0; i < 4; i++) {
        const pxX = 6 + i * 15;
        outlinedBox(ctx, pxX, 6, 9, 6, '#ffffff', null, '#cfd8e0');
        outlinedBox(ctx, pxX, h - 12, 9, 6, '#ffffff', null, '#cfd8e0');
      }
    });

    // Family Sofa (4x2) with cushions & colorful throw pillows
    this.props.sofa = this.makeProp(4, 2, (ctx, w, h) => {
      outlinedBox(ctx, 1, 2, w - 2, h - 4, '#bf6e49', '#db8b65', '#874629');
      for (let i = 0; i < 3; i++) {
        outlinedBox(ctx, 6 + i * 17, 7, 16, h - 12, '#d68660', '#eba07c', '#9e5838');
      }
      // Throw pillows
      outlinedBox(ctx, 6, 7, 7, 7, '#f2c94c', '#ffe385', '#ba9223');
      outlinedBox(ctx, w - 14, 7, 7, 7, '#58a6d9', '#88c8f2', '#35739e');
    });

    // Armchair (1x2)
    this.props.armchair = this.makeProp(1, 2, (ctx, w, h) => {
      outlinedBox(ctx, 1, 2, w - 2, h - 4, '#bf6e49', '#db8b65', '#874629');
      outlinedBox(ctx, 3, 6, w - 6, h - 11, '#d68660', '#eba07c', '#9e5838');
    });

    // TV Console (4x2)
    this.props.tvConsole = this.makeProp(4, 2, (ctx, w, h) => {
      outlinedBox(ctx, 2, 11, w - 4, h - 13, '#734b2e', '#996843', '#472c18');
      outlinedBox(ctx, 8, 1, w - 16, 15, '#20242c', '#3c4252', '#101217');
      px(ctx, 11, 4, w - 22, 9, '#4ea8de');
      px(ctx, 13, 5, 10, 3, '#9bd4f5'); // screen reflection
    });

    // Toy Train Track Set (4x3) with bridge, tiny trees & colorful train
    this.props.trainTrack = this.makeProp(4, 3, (ctx, w, h) => {
      outlinedBox(ctx, 1, 1, w - 2, h - 2, '#73bd60', '#92d67e', '#4f8f3f');
      ctx.strokeStyle = '#9e6938';
      ctx.lineWidth = 6;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.strokeStyle = '#e0be8d';
      ctx.lineWidth = 2;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      // Mini pond & trees inside track
      outlinedBox(ctx, 24, 18, 16, 10, '#58b4e8', '#8ad2fa', '#3582ad');
      outlinedBox(ctx, 14, 7, 10, 6, '#e04f4f', '#f57676', '#a32f2f');
      outlinedBox(ctx, 26, 7, 8, 6, '#4c8cd9', '#75aef2', '#2f619e');
      outlinedBox(ctx, 36, 7, 8, 6, '#f2c94c', '#ffe485', '#ba9223');
    });

    // Playground Slide (3x2)
    this.props.slide = this.makeProp(3, 2, (ctx, w, h) => {
      outlinedBox(ctx, 2, 3, 11, h - 6, '#d9534f', '#f27874', '#9c322f');
      outlinedBox(ctx, 12, 6, w - 15, h - 12, '#f2c444', '#ffe17a', '#bf911f');
      for (let y = 6; y < h - 6; y += 5) px(ctx, 4, y, 7, 2, '#fff8eb');
    });

    // Double Swing Set (4x2)
    this.props.swing = this.makeProp(4, 2, (ctx, w, h) => {
      outlinedBox(ctx, 2, 2, w - 4, 5, '#c94c4c', '#e66e6e', '#8c2b2b');
      outlinedBox(ctx, 2, 2, 5, h - 4, '#b83f3f', '#e06363', '#7a2222');
      outlinedBox(ctx, w - 7, 2, 5, h - 4, '#b83f3f', '#e06363', '#7a2222');
      px(ctx, 18, 7, 1, 14, '#3a3a42'); px(ctx, 27, 7, 1, 14, '#3a3a42');
      outlinedBox(ctx, 16, 20, 14, 5, '#4c8cd9', '#75aef2', '#2f619e');
      px(ctx, 36, 7, 1, 14, '#3a3a42'); px(ctx, 45, 7, 1, 14, '#3a3a42');
      outlinedBox(ctx, 34, 20, 14, 5, '#5bbf6c', '#82d991', '#3b8c49');
    });

    // BBQ Grill (2x1) with glowing coals & skewers
    this.props.bbqGrill = this.makeProp(2, 1, (ctx, w, h) => {
      outlinedBox(ctx, 2, 1, w - 4, h - 2, '#2d313a', '#4d5463', '#16181c');
      px(ctx, 5, 3, w - 10, 9, '#e85d33');
      px(ctx, 7, 5, 5, 3, '#ffd166');
      px(ctx, 17, 6, 6, 3, '#ffd166');
      for (let x = 7; x < w - 6; x += 4) px(ctx, x, 3, 1, 9, '#3a3f4a');
    });

    // Picnic Table (4x3)
    this.props.picnicTable = this.makeProp(4, 3, (ctx, w, h) => {
      outlinedBox(ctx, 4, 6, w - 8, h - 12, '#a36437', '#c4814f', '#6e3f1d');
      for (let y = 12; y < h - 8; y += 6) px(ctx, 6, y, w - 12, 1, '#6e3f1d');
      outlinedBox(ctx, 24, 16, 16, 12, '#e85d56', '#ff857e', '#ab352e'); // picnic platter
    });

    // Cat House (2x2) with pitched roof & cat cushion
    this.props.catHouse = this.makeProp(2, 2, (ctx, w, h) => {
      outlinedBox(ctx, 3, 9, w - 6, h - 10, '#deb07e', '#f2cfa5', '#a67647');
      outlinedBox(ctx, 1, 2, w - 2, 11, '#c9594b', '#e67c6e', '#8c3329');
      outlinedBox(ctx, 10, 17, 12, 12, '#2b201b', null, null);
      px(ctx, 12, 24, 8, 4, '#58a6d9'); // cushion
    });

    // Chicken Coop (3x2) with timber roof & nest straw
    this.props.chickenCoop = this.makeProp(3, 2, (ctx, w, h) => {
      outlinedBox(ctx, 2, 9, w - 4, h - 10, '#bd824d', '#d99e68', '#825229');
      outlinedBox(ctx, 1, 2, w - 2, 11, '#8f4738', '#b56351', '#59251b');
      outlinedBox(ctx, 18, 17, 12, 12, '#2b201b', null, null);
      px(ctx, 19, 25, 10, 3, '#f0c954'); // straw
    });

    // Family Car (3x5)
    this.props.familyCar = this.makeProp(3, 5, (ctx, w, h) => {
      outlinedBox(ctx, 4, 3, w - 8, h - 6, '#cfd6de', '#f0f4f8', '#8d98a6');
      outlinedBox(ctx, 8, 15, w - 16, 16, '#4d7ea8', '#79aed9', '#2e5170');
      outlinedBox(ctx, 8, 48, w - 16, 13, '#4d7ea8', '#79aed9', '#2e5170');
      px(ctx, 7, 4, 8, 4, '#ffe169');
      px(ctx, w - 15, 4, 8, 4, '#ffe169');
      px(ctx, 7, h - 8, 8, 3, '#e04f4f');
      px(ctx, w - 15, h - 8, 8, 3, '#e04f4f');
    });

    // Bicycle (2x1)
    this.props.bicycle = this.makeProp(2, 1, (ctx) => {
      outlinedBox(ctx, 3, 4, 8, 8, '#323640', null, null);
      outlinedBox(ctx, 21, 4, 8, 8, '#323640', null, null);
      px(ctx, 7, 7, 18, 2, '#e04f4f');
      px(ctx, 13, 4, 4, 2, '#24242b');
    });

    // Clothesline (3x1)
    this.props.clothesline = this.makeProp(3, 1, (ctx, w) => {
      px(ctx, 2, 6, w - 4, 2, '#5e5e69');
      outlinedBox(ctx, 6, 4, 8, 10, '#5ca8e6', '#8ac4f2', '#397ab0');
      outlinedBox(ctx, 18, 4, 8, 10, '#f08a9e', '#ffb3c2', '#bd5c70');
      outlinedBox(ctx, 32, 4, 8, 10, '#f2d06b', '#ffe594', '#ba9a3d');
    });

    // Lush Multi-Layered Shade Tree (3x3 visual canopy centered on 2x2 anchor)
    this.props.tree = this.makeProp(3, 3, (ctx) => {
      // Trunk
      outlinedBox(ctx, 19, 30, 10, 15, '#784c2c', '#9c673f', '#4d2d16');
      // Layered foliage crown
      outlinedBox(ctx, 6, 8, 36, 26, '#36803d', '#58b05d', '#225728');
      outlinedBox(ctx, 11, 3, 26, 22, '#479c4d', '#70c973', '#2d6e33');
      px(ctx, 15, 7, 10, 5, '#86db88');
      px(ctx, 27, 14, 7, 4, '#70c973');
    });
  }

  buildDecals() {
    // Non-colliding decorative indoor potted plant (1x1)
    this.decals.plant = this.makeTile((ctx) => {
      outlinedBox(ctx, 4, 9, 8, 6, '#b86843', '#d98862', '#824326');
      outlinedBox(ctx, 3, 3, 10, 7, '#469e4d', '#70c975', '#2a6b30');
    });

    // Non-colliding garden bush (1x1)
    this.decals.bush = this.makeTile((ctx) => {
      outlinedBox(ctx, 2, 3, 12, 11, '#3d8f44', '#65bf69', '#25612b');
      px(ctx, 5, 6, 2, 2, '#f07890');
      px(ctx, 10, 9, 2, 2, '#f7d354');
    });

    // Non-colliding garden lamp (1x1)
    this.decals.lamp = this.makeTile((ctx) => {
      px(ctx, 7, 7, 2, 8, '#2b2d36');
      outlinedBox(ctx, 5, 2, 6, 6, '#ffe285', '#fff8d4', '#d9a638');
    });

    // Non-colliding pool floatie (1x1)
    this.decals.floatie = this.makeTile((ctx) => {
      outlinedBox(ctx, 2, 2, 12, 12, '#f07890', '#ffa6b8', '#ba4c62');
      outlinedBox(ctx, 5, 5, 6, 6, PALETTE.waterA, null, null);
    });
  }
}

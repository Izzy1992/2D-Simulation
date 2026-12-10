export const TILE_SIZE = 16;

export const OCCUPANCY_TYPE = Object.freeze({
  NORMAL_WALKABLE: 'NORMAL_WALKABLE',
  SPECIAL_OCCUPANCY: 'SPECIAL_OCCUPANCY',
  ANIMATION_ONLY: 'ANIMATION_ONLY',
});

export const CELL_TYPE = Object.freeze({
  WALKABLE: 0,
  SOLID_WALL: 1,
  SOLID_OBJECT: 2,
  WATER: 3,
  DOORWAY: 4,
});

export const PALETTE = Object.freeze({
  outline: '#18181e',
  wallCap: '#2a2a2e',
  wallBevel: '#9fa3ad',
  wallPlaster: '#e5dfd3',
  wallTrim: '#7c746a',
  grassA: '#6ab04c',
  grassB: '#5da142',
  grassTuft: '#4a8534',
  stoneA: '#d4cfc5',
  stoneB: '#c3bdb1',
  stoneEdge: '#9e978b',
  woodOakA: '#c48f5a',
  woodOakB: '#b57f4b',
  woodMapleA: '#d8b484',
  woodMapleB: '#cca574',
  woodAshA: '#c7b59b',
  woodAshB: '#b9a68b',
  woodDeckA: '#a66d42',
  woodDeckB: '#945e36',
  tileCreamA: '#ece6d8',
  tileCreamB: '#dfd8c8',
  tileBathA: '#dcecf5',
  tileBathB: '#a8cbe0',
  corkA: '#d9b98c',
  corkB: '#cca878',
  sandA: '#e7d19b',
  sandB: '#dbc186',
  waterA: '#3aa6d8',
  waterB: '#2d8fc2',
  waterFoam: '#b6ebff',
  pondA: '#3d8f82',
  pondB: '#2f786c',
});

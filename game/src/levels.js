// Level definitions: three times of day over the same orchard, with
// 5 / 7 / 9 planted differences. Each difference id is understood by
// scene.js, which draws the right-hand panel with those changes applied.
// x/y are scene coordinates (panel is 608x560); r is the click radius.

export const PANEL_W = 608;
export const PANEL_H = 560;

export const DIFFS = {
  sunRays:    { x: 512, y: 78,  r: 44, label: 'the sun lost its rays' },
  cloud:      { x: 150, y: 66,  r: 42, label: 'a cloud drifted away' },
  birds:      { x: 330, y: 58,  r: 40, label: 'one bird flew off' },
  smoke:      { x: 452, y: 100, r: 36, label: 'the chimney smoke vanished' },
  vane:       { x: 405, y: 116, r: 30, label: 'the weather vane turned' },
  window:     { x: 340, y: 248, r: 34, label: 'a window went dark' },
  door:       { x: 405, y: 320, r: 38, label: 'the door changed colour' },
  apples:     { x: 108, y: 232, r: 52, label: 'the apples turned golden' },
  pears:      { x: 540, y: 258, r: 46, label: 'the pears disappeared' },
  fence:      { x: 221, y: 418, r: 40, label: 'a fence plank is painted' },
  laundry:    { x: 205, y: 333, r: 44, label: 'the shirt changed colour' },
  kite:       { x: 66,  y: 128, r: 40, label: 'the kite changed colour' },
  balloons:   { x: 492, y: 322, r: 42, label: 'a balloon popped' },
  cat:        { x: 300, y: 470, r: 42, label: 'the cat changed colour' },
  blanket:    { x: 150, y: 486, r: 52, label: 'the picnic blanket changed' },
  basket:     { x: 216, y: 452, r: 36, label: 'the picnic basket vanished' },
  watering:   { x: 452, y: 486, r: 38, label: 'the watering can changed colour' },
  mailbox:    { x: 560, y: 420, r: 36, label: 'the mailbox flag dropped' },
  tulips:     { x: 70,  y: 430, r: 44, label: 'the tulips changed colour' },
  mushrooms:  { x: 478, y: 530, r: 38, label: 'a mushroom sprouted' },
  butterfly:  { x: 262, y: 180, r: 34, label: 'the butterfly changed colour' },
  beehive:    { x: 36,  y: 340, r: 38, label: 'the beehive lost a stripe' },
  lanterns:   { x: 316, y: 248, r: 46, label: 'a lantern changed colour' },
  crate:      { x: 392, y: 492, r: 40, label: 'an apple is missing from the crate' },
};

export const LEVELS = [
  {
    name: 'Morning in the Orchard',
    short: 'Morning',
    time: 180,
    hints: 3,
    palette: {
      skyTop: '#7ec8e8', skyMid: '#bfe6f2', skyBot: '#fdf0cf',
      sun: '#ffd94d', sunCore: '#fff3b0', hillFar: '#9ccb8e', hillNear: '#6faf62',
      grass: '#7cc46a', grassDark: '#5da653', path: '#ecd9a8',
      houseWall: '#fff3dc', roof: '#c65b4a', trim: '#8a5a3b',
      leaf: '#4e9e4f', leafDark: '#38783f', leafLight: '#74c06a',
      cloud: '#ffffff', cloudShade: '#dceef5',
    },
    diffs: ['apples', 'door', 'cat', 'balloons', 'cloud'],
  },
  {
    name: 'Noon Picnic',
    short: 'Noon',
    time: 210,
    hints: 3,
    palette: {
      skyTop: '#3fa7e0', skyMid: '#8fd0f0', skyBot: '#e8f7e0',
      sun: '#ffe14d', sunCore: '#fff8c9', hillFar: '#8fc47e', hillNear: '#5da653',
      grass: '#6fbf5c', grassDark: '#4f9c46', path: '#f2e2b2',
      houseWall: '#fff8e6', roof: '#b84a3c', trim: '#7c4f30',
      leaf: '#3f9448', leafDark: '#2e7238', leafLight: '#66b85e',
      cloud: '#ffffff', cloudShade: '#d3e9f4',
    },
    diffs: ['sunRays', 'window', 'pears', 'laundry', 'blanket', 'mailbox', 'butterfly'],
  },
  {
    name: 'Golden Hour',
    short: 'Dusk',
    time: 240,
    hints: 4,
    palette: {
      skyTop: '#5b4a8a', skyMid: '#d96f5e', skyBot: '#ffc46b',
      sun: '#ff9a3d', sunCore: '#ffd98a', hillFar: '#7a6a8e', hillNear: '#4f6b4a',
      grass: '#5f9c56', grassDark: '#44763f', path: '#e8c48e',
      houseWall: '#ffe3c2', roof: '#9c4238', trim: '#6e452a',
      leaf: '#3d7d46', leafDark: '#2b5c34', leafLight: '#5da653',
      cloud: '#ffd9c4', cloudShade: '#e8a58e',
    },
    diffs: ['smoke', 'vane', 'fence', 'kite', 'basket', 'watering', 'tulips', 'lanterns', 'crate'],
  },
];

import { CellType, Action } from './types';

// Standard FrozenLake 4x4 Grid Layout
export const GRID_LAYOUT: CellType[] = [
  CellType.START, CellType.FROZEN, CellType.FROZEN, CellType.FROZEN,
  CellType.FROZEN, CellType.HOLE, CellType.FROZEN, CellType.HOLE,
  CellType.FROZEN, CellType.FROZEN, CellType.FROZEN, CellType.HOLE,
  CellType.HOLE, CellType.FROZEN, CellType.FROZEN, CellType.GOAL
];

export const GRID_SIZE = 4;
export const NUM_STATES = 16;
export const NUM_ACTIONS = 4;

export const ACTION_NAMES = {
  [Action.LEFT]: 'Left',
  [Action.DOWN]: 'Down',
  [Action.RIGHT]: 'Right',
  [Action.UP]: 'Up',
};

export const ACTION_ARROWS = {
  [Action.LEFT]: '←',
  [Action.DOWN]: '↓',
  [Action.RIGHT]: '→',
  [Action.UP]: '↑',
};

export const INITIAL_CONFIG = {
  learningRate: 0.1,
  discountFactor: 0.95,
  epsilon: 1.0,
  minEpsilon: 0.01,
  decayRate: 0.005, // Slightly faster decay for visual demo than the python script's 0.00005
  speedMs: 50,
};
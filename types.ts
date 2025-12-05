export enum CellType {
  START = 'S',
  FROZEN = 'F',
  HOLE = 'H',
  GOAL = 'G',
}

export enum Action {
  LEFT = 0,
  DOWN = 1,
  RIGHT = 2,
  UP = 3,
}

export interface SimulationConfig {
  learningRate: number;
  discountFactor: number;
  epsilon: number;
  minEpsilon: number;
  decayRate: number;
  speedMs: number;
}

export interface SimulationStats {
  episode: number;
  totalSuccess: number;
  currentEpsilon: number;
  history: { episode: number; reward: number; avgReward: number }[];
}

export type QTable = number[][]; // 16 states x 4 actions
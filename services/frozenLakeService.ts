import { GRID_LAYOUT, GRID_SIZE, NUM_STATES, NUM_ACTIONS } from '../constants';
import { QTable, CellType, Action } from '../types';

export const initializeQTable = (): QTable => {
  return Array.from({ length: NUM_STATES }, () => Array(NUM_ACTIONS).fill(0));
};

export const getNextState = (currentIndex: number, action: Action): number => {
  const row = Math.floor(currentIndex / GRID_SIZE);
  const col = currentIndex % GRID_SIZE;

  let newRow = row;
  let newCol = col;

  switch (action) {
    case Action.LEFT:
      newCol = Math.max(col - 1, 0);
      break;
    case Action.DOWN:
      newRow = Math.min(row + 1, GRID_SIZE - 1);
      break;
    case Action.RIGHT:
      newCol = Math.min(col + 1, GRID_SIZE - 1);
      break;
    case Action.UP:
      newRow = Math.max(row - 1, 0);
      break;
  }

  return newRow * GRID_SIZE + newCol;
};

export const getRewardAndStatus = (stateIndex: number): { reward: number; done: boolean } => {
  const cellType = GRID_LAYOUT[stateIndex];
  
  if (cellType === CellType.GOAL) {
    return { reward: 1, done: true };
  }
  if (cellType === CellType.HOLE) {
    return { reward: 0, done: true };
  }
  
  // Standard step (Frozen or Start)
  return { reward: 0, done: false };
};

export const chooseAction = (state: number, qTable: QTable, epsilon: number): Action => {
  if (Math.random() < epsilon) {
    // Explore
    return Math.floor(Math.random() * NUM_ACTIONS) as Action;
  } else {
    // Exploit
    const actions = qTable[state];
    let maxVal = -Infinity;
    let bestActions: Action[] = [];

    for (let i = 0; i < actions.length; i++) {
      if (actions[i] > maxVal) {
        maxVal = actions[i];
        bestActions = [i as Action];
      } else if (actions[i] === maxVal) {
        bestActions.push(i as Action);
      }
    }
    
    // Random tie-breaking
    return bestActions[Math.floor(Math.random() * bestActions.length)];
  }
};

export const updateQValue = (
  qTable: QTable,
  state: number,
  action: Action,
  reward: number,
  nextState: number,
  learningRate: number,
  discountFactor: number
): number => {
  const oldValue = qTable[state][action];
  const nextMax = Math.max(...qTable[nextState]);
  
  // Q(s, a) <- (1-alpha)*Q(s, a) + alpha*(reward + gamma * max(Q(s', a')))
  return (1 - learningRate) * oldValue + learningRate * (reward + discountFactor * nextMax);
};
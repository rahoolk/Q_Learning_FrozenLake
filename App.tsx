import React, { useState, useEffect, useRef, useCallback } from 'react';
import Grid from './components/Grid';
import Controls from './components/Controls';
import QTableViz from './components/QTableViz';
import Stats from './components/Stats';
import { initializeQTable, chooseAction, getNextState, getRewardAndStatus, updateQValue } from './services/frozenLakeService';
import { INITIAL_CONFIG, NUM_STATES, NUM_ACTIONS, GRID_LAYOUT, GRID_SIZE } from './constants';
import { SimulationConfig, SimulationStats, QTable } from './types';
import { Info } from 'lucide-react';

const App: React.FC = () => {
  // --- State ---
  const [config, setConfig] = useState<SimulationConfig>(INITIAL_CONFIG);
  const [isRunning, setIsRunning] = useState(false);
  
  // Simulation State
  const [agentPosition, setAgentPosition] = useState(0);
  const [qTable, setQTable] = useState<QTable>(initializeQTable());
  
  // Stats
  const [stats, setStats] = useState<SimulationStats>({
    episode: 0,
    totalSuccess: 0,
    currentEpsilon: INITIAL_CONFIG.epsilon,
    history: []
  });

  // Refs for loop logic to avoid closure staleness without excessive dependency arrays
  const qTableRef = useRef<QTable>(qTable);
  const agentPosRef = useRef(0);
  const statsRef = useRef(stats);
  const configRef = useRef(config);
  const rewardHistoryRef = useRef<number[]>([]); // To calculate moving average

  // Sync refs when state changes from user input or reset
  useEffect(() => { configRef.current = config; }, [config]);
  
  // --- Logic ---

  const resetSimulation = () => {
    setIsRunning(false);
    const newQ = initializeQTable();
    setQTable(newQ);
    qTableRef.current = newQ;
    
    setAgentPosition(0);
    agentPosRef.current = 0;
    
    const newStats = {
      episode: 0,
      totalSuccess: 0,
      currentEpsilon: INITIAL_CONFIG.epsilon, // Reset to initial config, not current config state if changed
      history: []
    };
    setStats(newStats);
    statsRef.current = newStats;
    rewardHistoryRef.current = [];
    
    // Also reset the config epsilon to start
    setConfig(prev => ({...prev, epsilon: INITIAL_CONFIG.epsilon}));
  };

  const step = useCallback(() => {
    const currentQ = qTableRef.current;
    const currentPos = agentPosRef.current;
    const currentEpsilon = statsRef.current.currentEpsilon;
    const { learningRate, discountFactor, decayRate, minEpsilon } = configRef.current;

    // 1. Choose Action
    const action = chooseAction(currentPos, currentQ, currentEpsilon);

    // 2. Take Action
    const nextState = getNextState(currentPos, action);
    const { reward, done } = getRewardAndStatus(nextState);

    // 3. Update Q-Table
    const newQValue = updateQValue(
        currentQ, 
        currentPos, 
        action, 
        reward, 
        nextState, 
        learningRate, 
        discountFactor
    );
    
    // Immutable update for React state (batched)
    const newQTable = [...currentQ];
    newQTable[currentPos] = [...currentQ[currentPos]];
    newQTable[currentPos][action] = newQValue;
    
    qTableRef.current = newQTable;
    setQTable(newQTable);

    // 4. Update Position or Reset Episode
    if (done) {
        // Episode Finished
        agentPosRef.current = 0; // Reset to start
        setAgentPosition(0);

        // Update Stats
        const newEpisode = statsRef.current.episode + 1;
        const isSuccess = reward === 1;
        const newTotalSuccess = statsRef.current.totalSuccess + (isSuccess ? 1 : 0);
        
        // Decay Epsilon
        const newEpsilon = Math.max(minEpsilon, currentEpsilon * Math.exp(-decayRate));

        // Track History
        rewardHistoryRef.current.push(reward);
        if(rewardHistoryRef.current.length > 100) rewardHistoryRef.current.shift();
        const avgReward = rewardHistoryRef.current.reduce((a,b) => a+b, 0) / rewardHistoryRef.current.length;

        const newStats = {
            episode: newEpisode,
            totalSuccess: newTotalSuccess,
            currentEpsilon: newEpsilon,
            history: [
                ...statsRef.current.history, 
                { episode: newEpisode, reward, avgReward }
            ].slice(-200) // Keep last 200 for chart memory
        };

        statsRef.current = newStats;
        setStats(newStats);

    } else {
        // Continue Episode
        agentPosRef.current = nextState;
        setAgentPosition(nextState);
    }

  }, []);

  // --- Game Loop ---
  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval>;

    if (isRunning) {
        // If speed is 0 (Turbo), we run multiple steps per tick or use a minimal interval
        const delay = config.speedMs === 0 ? 0 : config.speedMs;
        
        const runLoop = () => {
            if (config.speedMs === 0) {
                 // Turbo mode: Run 50 steps at once to speed up training visualization
                 for(let i=0; i<50; i++) step();
            } else {
                 step();
            }
        };

        intervalId = setInterval(runLoop, Math.max(1, delay));
    }

    return () => clearInterval(intervalId);
  }, [isRunning, config.speedMs, step]);


  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-4 md:p-8 font-sans">
      
      {/* Header */}
      <header className="max-w-7xl mx-auto mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
            FrozenLake Q-Learning
          </h1>
          <p className="text-slate-400 mt-2 text-sm md:text-base max-w-2xl">
            A visualization of an agent learning to navigate a slippery grid using the Q-Learning algorithm. 
            The agent explores the map, updates its Q-Table based on rewards, and eventually learns the optimal path to the goal (G).
          </p>
        </div>
        
        <div className="flex gap-2">
            <a href="https://gymnasium.farama.org/environments/toy_text/frozen_lake/" target="_blank" rel="noreferrer" className="flex items-center gap-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-lg transition-colors border border-slate-700">
                <Info size={14} /> Gymnasium Docs
            </a>
        </div>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 xl:grid-cols-12 gap-8">
        
        {/* Left Column: Stats & Q-Table (Takes more space on large screens) */}
        <div className="xl:col-span-8 space-y-6">
           <Stats stats={stats} />
           
           <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700">
              <div className="flex items-center justify-between mb-4">
                 <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    Q-Table Visualization
                 </h2>
                 <span className="text-xs text-slate-400 bg-slate-900 px-2 py-1 rounded border border-slate-700">
                    Values indicate expected future reward
                 </span>
              </div>
              <QTableViz qTable={qTable} agentPosition={agentPosition} />
           </div>
        </div>

        {/* Right Column: Grid & Controls */}
        <div className="xl:col-span-4 space-y-6 flex flex-col">
            
            {/* The Environment */}
            <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700 flex flex-col items-center justify-center min-h-[400px]">
                <h2 className="text-lg font-bold text-white mb-6 w-full text-left">Environment View</h2>
                <Grid agentPosition={agentPosition} />
                <div className="mt-6 flex gap-4 text-xs text-slate-400">
                    <div className="flex items-center gap-1"><span className="w-3 h-3 bg-yellow-900/40 border border-yellow-700 rounded-sm"></span> Start</div>
                    <div className="flex items-center gap-1"><span className="w-3 h-3 bg-blue-900/20 border border-blue-800 rounded-sm"></span> Ice</div>
                    <div className="flex items-center gap-1"><span className="w-3 h-3 bg-red-900/40 border border-red-700 rounded-sm"></span> Hole</div>
                    <div className="flex items-center gap-1"><span className="w-3 h-3 bg-green-900/40 border border-green-700 rounded-sm"></span> Goal</div>
                </div>
            </div>

            {/* Controls */}
            <Controls 
                config={config} 
                setConfig={setConfig} 
                isRunning={isRunning} 
                setIsRunning={setIsRunning}
                onReset={resetSimulation}
            />
        </div>

      </main>
    </div>
  );
};

export default App;
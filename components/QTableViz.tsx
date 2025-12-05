import React from 'react';
import { QTable } from '../types';
import { ACTION_ARROWS, GRID_LAYOUT, GRID_SIZE } from '../constants';

interface QTableVizProps {
  qTable: QTable;
  agentPosition: number;
}

const QTableViz: React.FC<QTableVizProps> = ({ qTable, agentPosition }) => {
  
  // Helper to determine background intensity based on Q-value
  // Q-values in FrozenLake usually range 0 to 1 (probability of success)
  const getIntensityColor = (val: number) => {
    if (val === 0) return 'bg-transparent text-slate-600';
    
    // Normalize slightly for visibility
    const intensity = Math.min(val * 0.9 + 0.1, 1); 
    
    // Green spectrum for positive
    return `bg-emerald-500/${Math.floor(intensity * 100)} text-white`;
  };

  return (
    <div className="w-full overflow-hidden rounded-xl border border-slate-700 bg-slate-800/50 shadow-sm">
      <div className="grid grid-cols-5 bg-slate-900 border-b border-slate-700 text-xs font-bold uppercase tracking-wider text-slate-400">
        <div className="p-2 text-center border-r border-slate-700">State</div>
        <div className="p-2 text-center border-r border-slate-700">Left</div>
        <div className="p-2 text-center border-r border-slate-700">Down</div>
        <div className="p-2 text-center border-r border-slate-700">Right</div>
        <div className="p-2 text-center">Up</div>
      </div>
      
      <div className="max-h-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-900">
        {qTable.map((actions, stateIndex) => {
            const isCurrent = agentPosition === stateIndex;
            const cellType = GRID_LAYOUT[stateIndex];
            const isTerminal = cellType === 'H' || cellType === 'G';

            return (
                <div 
                    key={stateIndex} 
                    className={`grid grid-cols-5 text-xs border-b border-slate-800 transition-colors duration-150 ${isCurrent ? 'bg-blue-900/30' : 'hover:bg-slate-800'}`}
                >
                    <div className="p-2 flex items-center justify-center border-r border-slate-700 font-mono text-slate-400">
                        {stateIndex} <span className="ml-1 opacity-50">({cellType})</span>
                    </div>
                    
                    {actions.map((val, actionIndex) => (
                        <div 
                            key={actionIndex} 
                            className={`p-1 flex items-center justify-center border-r border-slate-800 last:border-0 relative ${isTerminal ? 'opacity-20' : ''}`}
                        >
                            <div className={`w-full h-full rounded flex flex-col items-center justify-center ${getIntensityColor(val)}`}>
                                <span className="text-[10px] font-bold">{ACTION_ARROWS[actionIndex as 0|1|2|3]}</span>
                                <span className="text-[9px] scale-90">{val.toFixed(2)}</span>
                            </div>
                        </div>
                    ))}
                </div>
            );
        })}
      </div>
    </div>
  );
};

export default QTableViz;
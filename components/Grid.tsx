import React from 'react';
import { GRID_LAYOUT, GRID_SIZE } from '../constants';
import { CellType } from '../types';
import { Target, Skull, Flag, Snowflake, User } from 'lucide-react';

interface GridProps {
  agentPosition: number;
}

const Grid: React.FC<GridProps> = ({ agentPosition }) => {
  const getCellColor = (type: CellType) => {
    switch (type) {
      case CellType.START: return 'bg-yellow-900/40 border-yellow-700/50';
      case CellType.GOAL: return 'bg-green-900/40 border-green-700/50';
      case CellType.HOLE: return 'bg-red-900/40 border-red-700/50';
      default: return 'bg-blue-900/20 border-blue-800/50'; // Frozen
    }
  };

  const getIcon = (type: CellType) => {
    switch (type) {
      case CellType.START: return <Flag className="w-5 h-5 text-yellow-500 opacity-50" />;
      case CellType.GOAL: return <Target className="w-6 h-6 text-green-400" />;
      case CellType.HOLE: return <Skull className="w-5 h-5 text-red-500 opacity-60" />;
      default: return <Snowflake className="w-4 h-4 text-blue-300/20" />;
    }
  };

  return (
    <div className="grid grid-cols-4 gap-2 w-full max-w-md mx-auto aspect-square">
      {GRID_LAYOUT.map((cellType, index) => {
        const isAgentHere = agentPosition === index;
        
        return (
          <div
            key={index}
            className={`relative flex items-center justify-center rounded-lg border-2 transition-colors duration-300 ${getCellColor(cellType)}`}
          >
            {/* Background Icon */}
            <div className="absolute inset-0 flex items-center justify-center">
                {getIcon(cellType)}
            </div>

            {/* Agent */}
            {isAgentHere && (
               <div className="absolute inset-0 flex items-center justify-center z-10 animate-bounce">
                 <div className="bg-blue-500 text-white p-2 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.8)] border border-blue-400">
                    <User size={24} fill="currentColor" />
                 </div>
               </div>
            )}
            
            {/* Index Label (Optional debugging) */}
            <span className="absolute top-1 left-2 text-[10px] text-gray-500 font-mono">
              {index}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default Grid;
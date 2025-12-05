import React from 'react';
import { SimulationConfig } from '../types';
import { Play, Pause, RotateCcw, FastForward, Zap } from 'lucide-react';

interface ControlsProps {
  config: SimulationConfig;
  setConfig: React.Dispatch<React.SetStateAction<SimulationConfig>>;
  isRunning: boolean;
  setIsRunning: (val: boolean) => void;
  onReset: () => void;
}

const Controls: React.FC<ControlsProps> = ({ config, setConfig, isRunning, setIsRunning, onReset }) => {
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setConfig(prev => ({
      ...prev,
      [name]: parseFloat(value)
    }));
  };

  return (
    <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700 space-y-6">
      
      {/* Playback Controls */}
      <div className="flex gap-4 justify-center">
        <button
          onClick={() => setIsRunning(!isRunning)}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold shadow-lg transition-all ${
            isRunning 
              ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-900/20' 
              : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/20'
          }`}
        >
          {isRunning ? <><Pause size={20} /> Pause</> : <><Play size={20} /> Start Training</>}
        </button>

        <button
          onClick={onReset}
          className="flex items-center gap-2 px-4 py-3 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 transition-colors"
        >
          <RotateCcw size={20} /> Reset
        </button>
      </div>

      <hr className="border-slate-700" />

      {/* Speed Control */}
      <div className="space-y-2">
         <div className="flex justify-between items-center text-sm font-medium text-slate-300">
             <span className="flex items-center gap-2"><FastForward size={16} /> Speed (Delay: {config.speedMs}ms)</span>
             {config.speedMs === 0 && <span className="text-amber-400 flex items-center gap-1"><Zap size={12}/> Turbo</span>}
         </div>
         <input
            type="range"
            name="speedMs"
            min="0"
            max="500"
            step="10"
            value={config.speedMs}
            onChange={handleChange}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
            dir="rtl" // Right is slower (higher delay), Left is faster (lower delay)
         />
         <div className="flex justify-between text-xs text-slate-500">
            <span>Fast</span>
            <span>Slow</span>
         </div>
      </div>


      {/* Hyperparameters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-400 uppercase">Learning Rate (α)</label>
          <input
            type="number"
            name="learningRate"
            min="0.01"
            max="1"
            step="0.01"
            value={config.learningRate}
            onChange={handleChange}
            className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-400 uppercase">Discount Factor (γ)</label>
          <input
            type="number"
            name="discountFactor"
            min="0.1"
            max="1"
            step="0.01"
            value={config.discountFactor}
            onChange={handleChange}
            className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-400 uppercase">Start Epsilon (ε)</label>
          <input
             type="number"
             disabled={isRunning} // Can't change start epsilon while running
             title="Reset to apply changes"
             name="epsilon"
             min="0"
             max="1"
             step="0.1"
             value={config.epsilon}
             onChange={handleChange}
             className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-slate-400 disabled:opacity-50 cursor-not-allowed"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-400 uppercase">Decay Rate</label>
          <input
            type="number"
            name="decayRate"
            min="0.0001"
            max="0.1"
            step="0.0001"
            value={config.decayRate}
            onChange={handleChange}
            className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>
    </div>
  );
};

export default Controls;
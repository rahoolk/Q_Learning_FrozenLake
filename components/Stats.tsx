import React from 'react';
import { SimulationStats } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Award, BrainCircuit } from 'lucide-react';

interface StatsProps {
  stats: SimulationStats;
}

const Stats: React.FC<StatsProps> = ({ stats }) => {
  // Only take the last 50 points for performance if history grows too large
  const chartData = stats.history.slice(-100);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
      {/* Key Metrics Cards */}
      <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 flex flex-col justify-between">
         <div className="flex items-start justify-between">
            <div>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-wide">Episodes</p>
                <h3 className="text-2xl font-mono text-white mt-1">{stats.episode}</h3>
            </div>
            <div className="bg-blue-500/10 p-2 rounded-lg">
                <BrainCircuit className="text-blue-400" size={20} />
            </div>
         </div>
      </div>

      <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 flex flex-col justify-between">
         <div className="flex items-start justify-between">
            <div>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-wide">Epsilon (Exploration)</p>
                <h3 className="text-2xl font-mono text-white mt-1">{stats.currentEpsilon.toFixed(4)}</h3>
            </div>
            <div className="bg-purple-500/10 p-2 rounded-lg">
                <TargetIcon className="text-purple-400" size={20} />
            </div>
         </div>
         <div className="w-full bg-slate-700 h-1.5 rounded-full mt-3 overflow-hidden">
             <div className="bg-purple-500 h-full transition-all duration-300" style={{ width: `${stats.currentEpsilon * 100}%` }}></div>
         </div>
      </div>

      <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 flex flex-col justify-between">
         <div className="flex items-start justify-between">
            <div>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-wide">Total Successes</p>
                <h3 className="text-2xl font-mono text-white mt-1">{stats.totalSuccess}</h3>
            </div>
            <div className="bg-green-500/10 p-2 rounded-lg">
                <Award className="text-green-400" size={20} />
            </div>
         </div>
      </div>

      {/* Chart */}
      <div className="lg:col-span-3 bg-slate-800/50 p-4 rounded-xl border border-slate-700 h-[250px] relative">
         <h4 className="text-slate-400 text-xs font-bold uppercase tracking-wide mb-4 flex items-center gap-2">
            <TrendingUp size={14} /> Avg Reward (Last 100 Episodes)
         </h4>
         <div className="absolute inset-0 top-10 right-2 bottom-2 left-0">
             <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="episode" stroke="#64748b" fontSize={10} tickFormatter={(val) => val} />
                    <YAxis stroke="#64748b" fontSize={10} domain={[0, 1]} />
                    <Tooltip 
                        contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#e2e8f0' }}
                        itemStyle={{ color: '#60a5fa' }}
                        labelStyle={{ color: '#94a3b8' }}
                    />
                    <Line 
                        type="monotone" 
                        dataKey="avgReward" 
                        stroke="#3b82f6" 
                        strokeWidth={2} 
                        dot={false}
                        animationDuration={500}
                    />
                </LineChart>
             </ResponsiveContainer>
         </div>
      </div>
    </div>
  );
};

// Helper component for icon
const TargetIcon = ({className, size}: {className?: string, size: number}) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
);

export default Stats;
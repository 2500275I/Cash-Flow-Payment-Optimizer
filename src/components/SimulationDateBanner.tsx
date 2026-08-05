import React from 'react';
import { Calendar, Clock, Sparkles, ArrowRight } from 'lucide-react';
import { formatDisplayDate } from '../utils/dateUtils';

interface SimulationDateBannerProps {
  simulationDate: string;
  onSimulationDateChange: (newDate: string) => void;
}

export const SimulationDateBanner: React.FC<SimulationDateBannerProps> = ({
  simulationDate,
  onSimulationDateChange,
}) => {
  const addDaysToSimulation = (days: number) => {
    const current = new Date(simulationDate);
    if (isNaN(current.getTime())) return;
    current.setDate(current.getDate() + days);
    const newIso = current.toISOString().split('T')[0];
    onSimulationDateChange(newIso);
  };

  const isToday = simulationDate === new Date().toISOString().split('T')[0];

  return (
    <div id="simulation-banner" className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-slate-100 rounded-2xl p-4 sm:p-5 border border-indigo-900/60 shadow-md mb-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        
        {/* Banner Left Description */}
        <div className="flex items-start gap-3">
          <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20 shrink-0 mt-0.5">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                Active Reference Date: <span className="text-amber-300 font-bold underline underline-offset-4 decoration-amber-500/40">{formatDisplayDate(simulationDate)}</span>
              </h2>
              {isToday ? (
                <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Real Today
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Simulated Date
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
              This reference date drives all invoice payment calculations. Adjusting this date instantly updates countdown timers, discount expiration warnings, and high-priority flags across the entire database.
            </p>
          </div>
        </div>

        {/* Date Fast Forward Jump Buttons */}
        <div className="flex items-center gap-2 flex-wrap shrink-0 border-t lg:border-t-0 lg:border-l border-slate-800 pt-3 lg:pt-0 lg:pl-5">
          <span className="text-xs font-medium text-slate-400 mr-1 hidden sm:inline">Simulate time:</span>
          <button
            id="sim-plus-3-days"
            onClick={() => addDaysToSimulation(3)}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 transition-colors cursor-pointer"
          >
            +3 Days
          </button>
          <button
            id="sim-plus-7-days"
            onClick={() => addDaysToSimulation(7)}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 transition-colors cursor-pointer"
          >
            +7 Days
          </button>
          <button
            id="sim-plus-14-days"
            onClick={() => addDaysToSimulation(14)}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 transition-colors cursor-pointer"
          >
            +14 Days
          </button>
          <button
            id="sim-plus-30-days"
            onClick={() => addDaysToSimulation(30)}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 transition-colors cursor-pointer"
          >
            +30 Days
          </button>
        </div>

      </div>
    </div>
  );
};

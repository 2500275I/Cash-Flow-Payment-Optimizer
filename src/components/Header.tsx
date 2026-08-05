import React from 'react';
import { Landmark, Calendar, Upload, RefreshCw, PlusCircle, ShieldCheck, Trash2 } from 'lucide-react';
import { formatDisplayDate } from '../utils/dateUtils';

interface HeaderProps {
  simulationDate: string;
  onSimulationDateChange: (date: string) => void;
  onOpenUpload: () => void;
  onOpenManualAdd: () => void;
  onResetSamples: () => void;
  onDeleteAll: () => void;
  totalInvoicesCount: number;
  isLoadingSamples: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  simulationDate,
  onSimulationDateChange,
  onOpenUpload,
  onOpenManualAdd,
  onResetSamples,
  onDeleteAll,
  totalInvoicesCount,
  isLoadingSamples,
}) => {
  const handleTodayReset = () => {
    const today = new Date().toISOString().split('T')[0];
    onSimulationDateChange(today);
  };

  return (
    <header id="app-header" className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between py-3.5 gap-4">
          
          {/* Logo & Branding */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600/20 text-indigo-400 rounded-xl border border-indigo-500/30">
              <Landmark className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-semibold tracking-tight text-white font-sans">
                  CashFlow & Payment Optimizer
                </h1>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <ShieldCheck className="w-3 h-3" /> AI Active
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Optimize vendor payment timing, capture early discounts, and safeguard working capital
              </p>
            </div>
          </div>

          {/* Simulation Date Picker Control & Primary Actions */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Interactive Simulation Date Input */}
            <div className="flex items-center bg-slate-800/90 border border-slate-700/80 rounded-lg p-1.5 px-3 shadow-inner">
              <Calendar className="w-4 h-4 text-amber-400 mr-2 shrink-0" />
              <div className="flex flex-col">
                <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider leading-none">
                  Simulation Date
                </span>
                <input
                  type="date"
                  id="simulation-date-picker"
                  value={simulationDate}
                  onChange={(e) => e.target.value && onSimulationDateChange(e.target.value)}
                  className="bg-transparent text-sm font-semibold text-amber-300 focus:outline-none focus:ring-0 cursor-pointer text-slate-100"
                />
              </div>
              <button
                id="reset-date-today-btn"
                onClick={handleTodayReset}
                title="Reset simulation date to Today"
                className="ml-2 text-xs px-1.5 py-0.5 rounded bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-white transition-colors"
              >
                Today
              </button>
            </div>

            {/* Action Buttons */}
            <button
              id="upload-invoice-btn"
              onClick={onOpenUpload}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-all shadow-sm shadow-indigo-600/30 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Invoice</span>
            </button>

            <button
              id="add-manual-btn"
              onClick={onOpenManualAdd}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-sm font-medium transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 text-indigo-400" />
              <span className="hidden sm:inline">Add Entry</span>
            </button>

            <button
              id="reset-samples-btn"
              onClick={onResetSamples}
              disabled={isLoadingSamples}
              title="Reset sample invoices for demo testing"
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-slate-200 text-xs font-medium border border-slate-700 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingSamples ? 'animate-spin' : ''}`} />
              <span className="hidden md:inline">Sample Data</span>
            </button>

            <button
              id="delete-all-header-btn"
              onClick={onDeleteAll}
              disabled={totalInvoicesCount === 0}
              title={totalInvoicesCount === 0 ? "Database is empty" : "Delete all invoices in database"}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-all ${
                totalInvoicesCount === 0
                  ? 'bg-slate-800/40 text-slate-600 border-slate-800/80 cursor-not-allowed opacity-50'
                  : 'bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 hover:text-rose-100 border-rose-800/60 cursor-pointer shadow-xs'
              }`}
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-400" />
              <span>Delete All</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};

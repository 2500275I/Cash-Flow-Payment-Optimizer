import React from 'react';
import { Search, ArrowUpDown, Filter, AlertCircle, Zap, CheckCircle2, ListFilter, Trash2 } from 'lucide-react';
import { SortMethod } from '../types';

interface InvoiceListControlsProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  sortMethod: SortMethod;
  onSortMethodChange: (method: SortMethod) => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  selectedStatusFilter: string;
  onStatusFilterChange: (status: string) => void;
  categories: string[];
  totalCount: number;
  filteredCount: number;
  onOpenDeleteAll?: () => void;
}

export const InvoiceListControls: React.FC<InvoiceListControlsProps> = ({
  searchQuery,
  onSearchChange,
  sortMethod,
  onSortMethodChange,
  selectedCategory,
  onCategoryChange,
  selectedStatusFilter,
  onStatusFilterChange,
  categories,
  totalCount,
  filteredCount,
  onOpenDeleteAll,
}) => {
  return (
    <div id="invoice-controls" className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-xs mb-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        
        {/* Search input */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            id="invoice-search-input"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search vendor name, invoice #, terms, or details..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 placeholder-slate-400 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 bg-slate-200/80 hover:bg-slate-300 rounded-full w-4 h-4 flex items-center justify-center"
            >
              ×
            </button>
          )}
        </div>

        {/* Filter & Sort Controls */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* SORT METHOD SWITCHER (Explicit user requirement) */}
          <div className="flex items-center gap-1.5 bg-slate-100/90 p-1 rounded-xl border border-slate-200/80">
            <span className="text-xs font-semibold text-slate-500 px-2 flex items-center gap-1">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-600" /> Sort:
            </span>
            <button
              id="sort-due-date-btn"
              onClick={() => onSortMethodChange('dueDate')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                sortMethod === 'dueDate'
                  ? 'bg-white text-indigo-700 shadow-xs border border-slate-200 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
              title="Sort by Due Date (due first on top)"
            >
              By Due Date
            </button>
            <button
              id="sort-chronological-btn"
              onClick={() => onSortMethodChange('chronological')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                sortMethod === 'chronological'
                  ? 'bg-white text-indigo-700 shadow-xs border border-slate-200 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
              title="Sort Chronologically (first incurred to most recent)"
            >
              Chronological
            </button>
          </div>

          {/* Quick Status Filter Tabs */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => onStatusFilterChange('all')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                selectedStatusFilter === 'all'
                  ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              All ({totalCount})
            </button>
            <button
              onClick={() => onStatusFilterChange('highPriority')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer flex items-center gap-1 ${
                selectedStatusFilter === 'highPriority'
                  ? 'bg-amber-600 text-white border-amber-600 font-semibold'
                  : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
              }`}
            >
              <AlertCircle className="w-3 h-3" /> High Priority
            </button>
            <button
              onClick={() => onStatusFilterChange('earlyDiscount')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer flex items-center gap-1 ${
                selectedStatusFilter === 'earlyDiscount'
                  ? 'bg-emerald-600 text-white border-emerald-600 font-semibold'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              <Zap className="w-3 h-3" /> Discount Available
            </button>
          </div>

          {/* Category Dropdown Filter */}
          {categories.length > 0 && (
            <div className="flex items-center gap-1">
              <select
                id="category-filter-select"
                value={selectedCategory}
                onChange={(e) => onCategoryChange(e.target.value)}
                className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Delete All Invoices Button */}
          {totalCount > 0 && onOpenDeleteAll && (
            <button
              id="delete-all-controls-btn"
              onClick={onOpenDeleteAll}
              title="Delete all invoices currently in the database"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete All</span>
            </button>
          )}

        </div>

      </div>

      {/* Counter bar */}
      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span>
          Showing <strong className="text-slate-800">{filteredCount}</strong> of <strong className="text-slate-800">{totalCount}</strong> invoices in database
        </span>
        <span className="text-slate-400 font-normal hidden sm:inline">
          Active Sort: <strong className="text-indigo-600 font-medium">{sortMethod === 'dueDate' ? 'Due Date (Earliest First)' : 'Chronological (Oldest Issue Date First)'}</strong>
        </span>
      </div>
    </div>
  );
};

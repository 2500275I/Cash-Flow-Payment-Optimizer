import React from 'react';
import { AlertCircle, Zap, DollarSign, CheckCircle2, TrendingUp, CalendarDays } from 'lucide-react';
import { Invoice } from '../types';
import { calculateDaysRemaining, formatCurrency } from '../utils/dateUtils';

interface CashFlowSummaryCardsProps {
  invoices: Invoice[];
  simulationDate: string;
}

export const CashFlowSummaryCards: React.FC<CashFlowSummaryCardsProps> = ({
  invoices,
  simulationDate,
}) => {
  // Compute metrics relative to simulationDate
  let totalOutstanding = 0;
  let highPriorityCount = 0;
  let potentialDiscountSavings = 0;
  let activeDiscountCount = 0;
  let overdueCount = 0;
  let overdueAmount = 0;
  let totalPaidAmount = 0;

  invoices.forEach((inv) => {
    const daysLeft = calculateDaysRemaining(simulationDate, inv.dueDate);
    const isUnpaidOrScheduled = inv.status !== 'Paid';

    if (inv.status === 'Paid') {
      totalPaidAmount += inv.totalAmount;
      return;
    }

    if (isUnpaidOrScheduled) {
      totalOutstanding += inv.totalAmount;

      // High priority if daysLeft < 5 (including overdue)
      if (daysLeft < 5) {
        highPriorityCount++;
      }

      if (daysLeft < 0) {
        overdueCount++;
        overdueAmount += inv.totalAmount;
      }

      // Early discount check
      if (inv.hasEarlyDiscount && inv.discountDeadline && inv.discountAmount) {
        const discountDaysLeft = calculateDaysRemaining(simulationDate, inv.discountDeadline);
        if (discountDaysLeft >= 0) {
          potentialDiscountSavings += inv.discountAmount;
          activeDiscountCount++;
        }
      }
    }
  });

  return (
    <div id="cashflow-summary-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      
      {/* Total Outstanding Card */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
            Total Outstanding
          </span>
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <p className="text-2xl font-bold text-slate-900 tracking-tight">
            {formatCurrency(totalOutstanding)}
          </p>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Across {invoices.filter(i => i.status !== 'Paid').length} unpaid & scheduled invoices
        </p>
      </div>

      {/* High Priority Actions Card */}
      <div className={`bg-white rounded-2xl p-4 border transition-shadow shadow-xs hover:shadow-md ${
        highPriorityCount > 0 ? 'border-amber-300 ring-2 ring-amber-400/20' : 'border-slate-200/80'
      }`}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-amber-700 uppercase tracking-wider flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5 text-amber-600" /> High Priority (&lt; 5 Days)
          </span>
          <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
            <CalendarDays className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <p className="text-2xl font-bold text-amber-900 tracking-tight">
            {highPriorityCount} <span className="text-sm font-normal text-slate-600">invoices</span>
          </p>
          {overdueCount > 0 && (
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-700">
              {overdueCount} Overdue
            </span>
          )}
        </div>
        <p className="text-xs text-slate-500 mt-1">
          {overdueAmount > 0 ? `${formatCurrency(overdueAmount)} past due date!` : 'Requires immediate payment attention'}
        </p>
      </div>

      {/* Available Early Discount Savings Card */}
      <div className="bg-white rounded-2xl p-4 border border-emerald-200 shadow-xs hover:shadow-md transition-shadow bg-gradient-to-br from-emerald-50/40 to-white">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-emerald-800 uppercase tracking-wider flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-emerald-600 fill-emerald-500/20" /> Early Discount Savings
          </span>
          <div className="p-2 bg-emerald-100/80 text-emerald-700 rounded-xl">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <p className="text-2xl font-bold text-emerald-900 tracking-tight">
            {formatCurrency(potentialDiscountSavings)}
          </p>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
            {activeDiscountCount} active
          </span>
        </div>
        <p className="text-xs text-slate-600 mt-1">
          Claimable working capital savings if paid before discount deadlines
        </p>
      </div>

      {/* Settled Payments Card */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
            Settled / Paid
          </span>
          <div className="p-2 bg-slate-100 text-slate-600 rounded-xl">
            <CheckCircle2 className="w-5 h-5 text-slate-600" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <p className="text-2xl font-bold text-slate-800 tracking-tight">
            {formatCurrency(totalPaidAmount)}
          </p>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          {invoices.filter(i => i.status === 'Paid').length} completed vendor settlements
        </p>
      </div>

    </div>
  );
};

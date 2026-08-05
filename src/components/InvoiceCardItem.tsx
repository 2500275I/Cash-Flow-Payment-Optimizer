import React from 'react';
import { 
  AlertCircle, 
  Zap, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  Trash2, 
  FileText, 
  DollarSign, 
  ChevronRight,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { Invoice } from '../types';
import { 
  calculateDaysRemaining, 
  formatCurrency, 
  formatDisplayDate, 
  isInvoiceHighPriority 
} from '../utils/dateUtils';

interface InvoiceCardItemProps {
  invoice: Invoice;
  simulationDate: string;
  onSelectInvoice: (invoice: Invoice) => void;
  onDeleteInvoice: (id: string, vendorName: string) => void;
  onToggleStatus: (invoice: Invoice, newStatus: 'Unpaid' | 'Paid' | 'Scheduled') => void;
}

export const InvoiceCardItem: React.FC<InvoiceCardItemProps> = ({
  invoice,
  simulationDate,
  onSelectInvoice,
  onDeleteInvoice,
  onToggleStatus,
}) => {
  // Days due remaining relative to simulationDate
  const daysDueLeft = calculateDaysRemaining(simulationDate, invoice.dueDate);
  
  // High priority check (< 5 days due left)
  const isHighPriority = isInvoiceHighPriority(daysDueLeft, invoice.status);
  const isOverdue = invoice.status !== 'Paid' && daysDueLeft < 0;

  // Early payment discount calculations
  let daysDiscountLeft: number | null = null;
  let isDiscountActive = false;

  if (invoice.hasEarlyDiscount && invoice.discountDeadline) {
    daysDiscountLeft = calculateDaysRemaining(simulationDate, invoice.discountDeadline);
    isDiscountActive = invoice.status !== 'Paid' && daysDiscountLeft >= 0;
  }

  return (
    <div 
      id={`invoice-card-${invoice.id}`}
      className={`group bg-white rounded-2xl border transition-all duration-200 hover:shadow-lg relative overflow-hidden ${
        isOverdue 
          ? 'border-red-300 ring-2 ring-red-500/20 bg-gradient-to-r from-red-50/20 to-white' 
          : isHighPriority && invoice.status !== 'Paid'
            ? 'border-amber-300 ring-2 ring-amber-400/20 bg-gradient-to-r from-amber-50/20 to-white'
            : invoice.status === 'Paid'
              ? 'border-slate-200/80 bg-slate-50/50 opacity-80'
              : 'border-slate-200/90 hover:border-indigo-300'
      }`}
    >
      {/* High Priority Top Accent Strip */}
      {isHighPriority && invoice.status !== 'Paid' && (
        <div className={`h-1.5 w-full ${isOverdue ? 'bg-red-500' : 'bg-amber-500'}`} />
      )}

      <div className="p-4 sm:p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Main Info Column: Vendor Name, Summary, Badges */}
          <div className="flex-1 min-w-0">
            
            {/* Header row: Vendor Name + Status Badge + Category */}
            <div className="flex items-center gap-2 flex-wrap mb-1.5">
              
              {/* Clickable Vendor Name (Explicit prompt requirement) */}
              <button
                id={`vendor-name-link-${invoice.id}`}
                onClick={() => onSelectInvoice(invoice)}
                className="text-lg font-bold text-slate-900 hover:text-indigo-600 transition-colors text-left flex items-center gap-1.5 group-hover:underline cursor-pointer"
              >
                <span>{invoice.vendorName}</span>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-transform group-hover:translate-x-0.5" />
              </button>

              <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                {invoice.invoiceNumber}
              </span>

              {invoice.category && (
                <span className="text-xs font-medium text-slate-600 bg-slate-100/80 px-2 py-0.5 rounded-full border border-slate-200/60">
                  {invoice.category}
                </span>
              )}

              {/* Status Badge */}
              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border inline-flex items-center gap-1 ${
                invoice.status === 'Paid'
                  ? 'bg-slate-100 text-slate-700 border-slate-300'
                  : invoice.status === 'Scheduled'
                    ? 'bg-blue-50 text-blue-700 border-blue-200'
                    : isOverdue
                      ? 'bg-red-100 text-red-800 border-red-200 animate-pulse'
                      : isHighPriority
                        ? 'bg-amber-100 text-amber-800 border-amber-300'
                        : 'bg-emerald-50 text-emerald-800 border-emerald-200'
              }`}>
                {invoice.status === 'Paid' && <CheckCircle2 className="w-3.5 h-3.5 text-slate-600" />}
                {invoice.status === 'Scheduled' && <Clock className="w-3.5 h-3.5 text-blue-600" />}
                <span>{invoice.status === 'Unpaid' && isOverdue ? 'Overdue' : invoice.status}</span>
              </span>

              {/* High Priority Tag Badge (< 5 days due left) */}
              {isHighPriority && invoice.status !== 'Paid' && (
                <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border inline-flex items-center gap-1 shadow-2xs ${
                  isOverdue
                    ? 'bg-red-600 text-white border-red-600'
                    : 'bg-amber-500 text-slate-950 border-amber-400'
                }`}>
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>HIGH PRIORITY</span>
                </span>
              )}
            </div>

            {/* 1-Sentence Summary (Explicit prompt requirement) */}
            <p className="text-sm text-slate-600 leading-relaxed font-normal mb-3">
              {invoice.summary ? invoice.summary.replace(/\b(USD|SGD|EUR|GBP|AUD|CAD)\b\s*/gi, '$').replace(/\$\$+/g, '$') : ''}
            </p>

            {/* Timers & Expiration Badges Row */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              
              {/* Due Date Countdown Timer */}
              <div className={`px-3 py-1 rounded-xl border font-medium flex items-center gap-1.5 ${
                invoice.status === 'Paid'
                  ? 'bg-slate-100 text-slate-600 border-slate-200'
                  : isOverdue
                    ? 'bg-red-100 text-red-800 border-red-300 font-bold'
                    : daysDueLeft <= 2
                      ? 'bg-amber-100 text-amber-900 border-amber-300 font-semibold'
                      : 'bg-slate-100 text-slate-800 border-slate-200'
              }`}>
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <span>Due Date: {formatDisplayDate(invoice.dueDate)}</span>
                <span className="font-bold border-l border-slate-300/80 pl-1.5 ml-0.5">
                  {invoice.status === 'Paid' ? (
                    'Settled'
                  ) : daysDueLeft < 0 ? (
                    <span className="text-red-700">OVERDUE by {Math.abs(daysDueLeft)} {Math.abs(daysDueLeft) === 1 ? 'day' : 'days'}</span>
                  ) : daysDueLeft === 0 ? (
                    <span className="text-amber-800">Due Today!</span>
                  ) : (
                    <span>{daysDueLeft} {daysDueLeft === 1 ? 'day due left' : 'days due left'}</span>
                  )}
                </span>
              </div>

              {/* Early Payment Discount Lost Timer (Explicit prompt requirement) */}
              {invoice.hasEarlyDiscount && daysDiscountLeft !== null && (
                <div className={`px-3 py-1 rounded-xl border font-medium flex items-center gap-1.5 ${
                  invoice.status === 'Paid'
                    ? 'bg-slate-100 text-slate-500 border-slate-200'
                    : daysDiscountLeft >= 0
                      ? 'bg-emerald-100 text-emerald-900 border-emerald-300 font-semibold shadow-2xs'
                      : 'bg-slate-100 text-slate-500 border-slate-200 line-through opacity-70'
                }`}>
                  <Zap className={`w-3.5 h-3.5 ${daysDiscountLeft >= 0 ? 'text-emerald-600 fill-emerald-500/20' : 'text-slate-400'}`} />
                  <span>
                    Early Discount ({invoice.discountPercentage ? `${invoice.discountPercentage}%` : 'Eligible'}
                    {invoice.discountAmount ? ` / ${formatCurrency(invoice.discountAmount, invoice.currency)}` : ''})
                  </span>
                  <span className="font-bold border-l border-slate-300/80 pl-1.5 ml-0.5">
                    {invoice.status === 'Paid' ? (
                      'Claimed/N/A'
                    ) : daysDiscountLeft > 0 ? (
                      <span className="text-emerald-800">{daysDiscountLeft} {daysDiscountLeft === 1 ? 'day left before lost' : 'days left before lost'}</span>
                    ) : daysDiscountLeft === 0 ? (
                      <span className="text-amber-800 font-bold">Last day for discount!</span>
                    ) : (
                      <span className="text-slate-500">Discount lost ({Math.abs(daysDiscountLeft)} days ago)</span>
                    )}
                  </span>
                </div>
              )}

            </div>

          </div>

          {/* Right Column: Amount + Action Controls */}
          <div className="flex md:flex-col items-center md:items-end justify-between border-t md:border-t-0 pt-3 md:pt-0 border-slate-100 shrink-0 gap-3">
            
            {/* Total Amount */}
            <div className="text-left md:text-right">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-medium block">
                Invoice Total
              </span>
              <span className="text-xl font-bold text-slate-900 tracking-tight">
                {formatCurrency(invoice.totalAmount, invoice.currency)}
              </span>
              {invoice.hasEarlyDiscount && invoice.discountAmount && daysDiscountLeft !== null && daysDiscountLeft >= 0 && invoice.status !== 'Paid' && (
                <span className="text-xs font-semibold text-emerald-700 block mt-0.5">
                  Pay {formatCurrency(invoice.totalAmount - invoice.discountAmount, invoice.currency)} early
                </span>
              )}
            </div>

            {/* Quick Action Buttons */}
            <div className="flex items-center gap-1.5">
              
              {/* Quick Status Toggle */}
              {invoice.status !== 'Paid' ? (
                <button
                  id={`mark-paid-btn-${invoice.id}`}
                  onClick={() => onToggleStatus(invoice, 'Paid')}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium transition-colors flex items-center gap-1 cursor-pointer shadow-xs"
                  title="Mark as Paid"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Mark Paid</span>
                </button>
              ) : (
                <button
                  id={`mark-unpaid-btn-${invoice.id}`}
                  onClick={() => onToggleStatus(invoice, 'Unpaid')}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-medium transition-colors cursor-pointer"
                  title="Reopen / Mark Unpaid"
                >
                  Unpaid
                </button>
              )}

              {/* View Full Details Button */}
              <button
                id={`view-details-btn-${invoice.id}`}
                onClick={() => onSelectInvoice(invoice)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                title="View Full Invoice Details"
              >
                <FileText className="w-4 h-4" />
              </button>

              {/* Delete Button (Explicit prompt requirement) */}
              <button
                id={`delete-invoice-btn-${invoice.id}`}
                onClick={() => onDeleteInvoice(invoice.id, invoice.vendorName)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-red-100 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                title="Delete Invoice from Database"
              >
                <Trash2 className="w-4 h-4" />
              </button>

            </div>

          </div>

        </div>
      </div>
    </div>
  );
};

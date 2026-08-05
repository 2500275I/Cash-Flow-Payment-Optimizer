import React from 'react';
import { 
  X, 
  Calendar, 
  AlertCircle, 
  Zap, 
  CheckCircle2, 
  Clock, 
  Trash2, 
  FileText, 
  Download, 
  Building2, 
  Receipt, 
  Tag, 
  TrendingUp,
  DollarSign
} from 'lucide-react';
import { Invoice } from '../types';
import { 
  calculateDaysRemaining, 
  formatCurrency, 
  formatDisplayDate, 
  isInvoiceHighPriority 
} from '../utils/dateUtils';

interface InvoiceDetailModalProps {
  invoice: Invoice | null;
  simulationDate: string;
  onClose: () => void;
  onDelete: (id: string, vendorName: string) => void;
  onToggleStatus: (invoice: Invoice, newStatus: 'Unpaid' | 'Paid' | 'Scheduled') => void;
}

export const InvoiceDetailModal: React.FC<InvoiceDetailModalProps> = ({
  invoice,
  simulationDate,
  onClose,
  onDelete,
  onToggleStatus,
}) => {
  if (!invoice) return null;

  const daysDueLeft = calculateDaysRemaining(simulationDate, invoice.dueDate);
  const isHighPriority = isInvoiceHighPriority(daysDueLeft, invoice.status);
  const isOverdue = invoice.status !== 'Paid' && daysDueLeft < 0;

  let daysDiscountLeft: number | null = null;
  if (invoice.hasEarlyDiscount && invoice.discountDeadline) {
    daysDiscountLeft = calculateDaysRemaining(simulationDate, invoice.discountDeadline);
  }

  return (
    <div id="invoice-detail-modal-backdrop" className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-3xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Top Modal Header */}
        <div className="bg-slate-900 text-white p-6 flex items-start justify-between relative">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-600/30 text-indigo-400 rounded-2xl border border-indigo-500/30">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-bold text-white">{invoice.vendorName}</h2>
                <span className="text-xs font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
                  {invoice.invoiceNumber}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Issued on {formatDisplayDate(invoice.issueDate)} • Terms: {invoice.paymentTerms}
              </p>
            </div>
          </div>

          <button
            id="close-detail-modal-btn"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          
          {/* Key Overview Banner */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
            <div>
              <span className="text-xs font-medium text-slate-500 uppercase block">Total Amount</span>
              <span className="text-2xl font-extrabold text-slate-900">
                {formatCurrency(invoice.totalAmount, invoice.currency)}
              </span>
            </div>

            <div>
              <span className="text-xs font-medium text-slate-500 uppercase block">Payment Status</span>
              <div className="flex items-center gap-2 mt-1">
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border inline-flex items-center gap-1 ${
                  invoice.status === 'Paid'
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                    : invoice.status === 'Scheduled'
                      ? 'bg-blue-100 text-blue-800 border-blue-300'
                      : isOverdue
                        ? 'bg-red-100 text-red-800 border-red-300'
                        : 'bg-amber-100 text-amber-800 border-amber-300'
                }`}>
                  {invoice.status}
                </span>
                {isHighPriority && invoice.status !== 'Paid' && (
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-500 text-slate-950 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> High Priority
                  </span>
                )}
              </div>
            </div>

            <div>
              <span className="text-xs font-medium text-slate-500 uppercase block">Due Date Countdown</span>
              <span className={`text-sm font-bold block mt-1 ${isOverdue ? 'text-red-700' : 'text-slate-900'}`}>
                {formatDisplayDate(invoice.dueDate)}
                <span className="text-xs block font-normal text-slate-600">
                  ({daysDueLeft < 0 ? `Overdue by ${Math.abs(daysDueLeft)} days` : `${daysDueLeft} days due left`})
                </span>
              </span>
            </div>
          </div>

          {/* 1-Sentence Summary Section */}
          <div className="bg-indigo-50/60 p-4 rounded-2xl border border-indigo-100">
            <h3 className="text-xs font-semibold text-indigo-900 uppercase tracking-wider mb-1 flex items-center gap-1">
              <Receipt className="w-3.5 h-3.5 text-indigo-600" /> AI Executive Summary
            </h3>
            <p className="text-sm text-indigo-950 font-medium leading-relaxed">
              {invoice.summary ? invoice.summary.replace(/\b(USD|SGD|EUR|GBP|AUD|CAD)\b\s*/gi, '$').replace(/\$\$+/g, '$') : ''}
            </p>
          </div>

          {/* Early Payment Discount Highlight Box */}
          {invoice.hasEarlyDiscount && invoice.discountDeadline && (
            <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200">
              <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
                <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider flex items-center gap-1">
                  <Zap className="w-4 h-4 text-emerald-600 fill-emerald-500/20" /> Early Payment Discount Benefit
                </span>
                {daysDiscountLeft !== null && daysDiscountLeft >= 0 ? (
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-600 text-white">
                    {daysDiscountLeft} {daysDiscountLeft === 1 ? 'day left' : 'days left'} before discount expires
                  </span>
                ) : (
                  <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-600">
                    Expired
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-700">
                <div>
                  <span className="text-slate-500 block">Discount Rate:</span>
                  <span className="font-bold text-slate-900">{invoice.discountPercentage || 2}% rebate</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Cash Savings:</span>
                  <span className="font-bold text-emerald-700">{formatCurrency(invoice.discountAmount || 0, invoice.currency)}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Discount Deadline:</span>
                  <span className="font-bold text-slate-900">{formatDisplayDate(invoice.discountDeadline)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Line Items Breakdown Table */}
          {invoice.lineItems && invoice.lineItems.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Line Items Breakdown
              </h3>
              <div className="border border-slate-200 rounded-2xl overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="p-3">Description</th>
                      <th className="p-3 text-right">Qty</th>
                      <th className="p-3 text-right">Unit Price</th>
                      <th className="p-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-800">
                    {invoice.lineItems.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="p-3 font-medium">{item.description}</td>
                        <td className="p-3 text-right">{item.quantity}</td>
                        <td className="p-3 text-right">{formatCurrency(item.unitPrice, invoice.currency)}</td>
                        <td className="p-3 text-right font-semibold">{formatCurrency(item.total, invoice.currency)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Notes & File Preview Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {invoice.notes && (
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80">
                <span className="text-xs font-semibold text-slate-500 uppercase block mb-1">Notes / Terms</span>
                <p className="text-xs text-slate-700 leading-relaxed">{invoice.notes}</p>
              </div>
            )}

            {invoice.fileDataUrl && (
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-500 uppercase block mb-1">Uploaded Attachment</span>
                  <p className="text-xs font-mono text-slate-700 truncate">{invoice.fileName || 'Invoice Document'}</p>
                </div>
                <div className="mt-3">
                  <a
                    href={invoice.fileDataUrl}
                    download={invoice.fileName || 'invoice'}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" /> Download File
                  </a>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Modal Footer Controls */}
        <div className="bg-slate-100 p-4 sm:p-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          
          <button
            id="detail-modal-delete-btn"
            onClick={() => {
              onDelete(invoice.id, invoice.vendorName);
              onClose();
            }}
            className="px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer border border-red-200"
          >
            <Trash2 className="w-4 h-4" /> Delete Invoice
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 hidden sm:inline">Change Status:</span>
            
            <button
              id="status-unpaid-btn"
              onClick={() => onToggleStatus(invoice, 'Unpaid')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer border ${
                invoice.status === 'Unpaid'
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              Unpaid
            </button>

            <button
              id="status-scheduled-btn"
              onClick={() => onToggleStatus(invoice, 'Scheduled')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer border ${
                invoice.status === 'Scheduled'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              Scheduled
            </button>

            <button
              id="status-paid-btn"
              onClick={() => onToggleStatus(invoice, 'Paid')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer border ${
                invoice.status === 'Paid'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              Paid
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};

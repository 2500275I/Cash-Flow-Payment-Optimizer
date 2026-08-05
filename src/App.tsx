import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { SimulationDateBanner } from './components/SimulationDateBanner';
import { CashFlowSummaryCards } from './components/CashFlowSummaryCards';
import { InvoiceListControls } from './components/InvoiceListControls';
import { InvoiceCardItem } from './components/InvoiceCardItem';
import { InvoiceDetailModal } from './components/InvoiceDetailModal';
import { UploadModal } from './components/UploadModal';
import { ManualAddModal } from './components/ManualAddModal';
import { DeleteAllModal } from './components/DeleteAllModal';
import { Invoice, SortMethod } from './types';
import { calculateDaysRemaining, formatToISODate } from './utils/dateUtils';
import { AlertCircle, FileX, Sparkles, Plus, Upload, RefreshCw } from 'lucide-react';

export default function App() {
  // Today's date default (automatically adjusts to current day's date)
  const todayIso = formatToISODate(new Date());
  const [simulationDate, setSimulationDate] = useState<string>(todayIso);

  // Invoices list state
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isResetting, setIsResetting] = useState<boolean>(false);

  // Sorting & Filtering state
  const [sortMethod, setSortMethod] = useState<SortMethod>('dueDate'); // 'dueDate' or 'chronological'
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');

  // Modal states
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState<boolean>(false);
  const [isManualModalOpen, setIsManualModalOpen] = useState<boolean>(false);
  const [isDeleteAllModalOpen, setIsDeleteAllModalOpen] = useState<boolean>(false);
  const [isDeletingAll, setIsDeletingAll] = useState<boolean>(false);

  // Notification / Toast state
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'info' | 'error'; text: string } | null>(null);

  const showToast = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMessage({ type, text });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Fetch invoices from backend database
  const fetchInvoices = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/invoices');
      const data = await res.json();
      if (data.success && Array.isArray(data.invoices)) {
        setInvoices(data.invoices);
      }
    } catch (err) {
      console.error('Error fetching invoices:', err);
      showToast('Could not load invoices from database', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  // Delete invoice handler (direct deletion without blocked window.confirm)
  const handleDeleteInvoice = async (id: string, vendorName: string) => {
    try {
      const res = await fetch(`/api/invoices/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setInvoices((prev) => prev.filter((inv) => inv.id !== id));
        if (selectedInvoice?.id === id) {
          setSelectedInvoice(null);
        }
        showToast(`Invoice from "${vendorName || 'Vendor'}" deleted successfully.`);
      } else {
        throw new Error(data.error || 'Delete failed');
      }
    } catch (err) {
      console.error('Delete invoice error:', err);
      showToast('Failed to delete invoice', 'error');
    }
  };

  // Toggle status handler (Paid / Unpaid / Scheduled)
  const handleToggleStatus = async (invoice: Invoice, newStatus: 'Unpaid' | 'Paid' | 'Scheduled') => {
    try {
      const res = await fetch(`/api/invoices/${invoice.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (data.success && data.invoice) {
        setInvoices((prev) =>
          prev.map((inv) => (inv.id === invoice.id ? { ...inv, status: newStatus } : inv))
        );
        if (selectedInvoice?.id === invoice.id) {
          setSelectedInvoice((prev) => (prev ? { ...prev, status: newStatus } : null));
        }
        showToast(`Updated "${invoice.vendorName}" status to ${newStatus}.`);
      }
    } catch (err) {
      showToast('Failed to update status', 'error');
    }
  };

  // Reset demo sample data handler
  const handleResetSamples = async () => {
    setIsResetting(true);
    try {
      const res = await fetch('/api/invoices/reset-sample', { method: 'POST' });
      const data = await res.json();
      if (data.success && Array.isArray(data.invoices)) {
        setInvoices(data.invoices);
        showToast('Database reset to sample invoice portfolio.');
      }
    } catch (err) {
      showToast('Error resetting sample invoices', 'error');
    } finally {
      setIsResetting(false);
    }
  };

  // Delete all invoices handler
  const handleDeleteAll = async () => {
    setIsDeletingAll(true);
    try {
      const res = await fetch('/api/invoices', { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setInvoices([]);
        setSelectedInvoice(null);
        setIsDeleteAllModalOpen(false);
        showToast('All invoices have been deleted from the database.');
      } else {
        showToast('Failed to delete all invoices', 'error');
      }
    } catch (err) {
      console.error('Delete all invoices error:', err);
      showToast('Error connecting to server', 'error');
    } finally {
      setIsDeletingAll(false);
    }
  };

  // Extract unique categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    invoices.forEach((inv) => {
      if (inv.category) set.add(inv.category);
    });
    return Array.from(set).sort();
  }, [invoices]);

  // Filtered and Sorted invoices list
  const processedInvoices = useMemo(() => {
    let result = [...invoices];

    // 1. Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (inv) =>
          inv.vendorName.toLowerCase().includes(q) ||
          inv.invoiceNumber.toLowerCase().includes(q) ||
          inv.summary.toLowerCase().includes(q) ||
          inv.paymentTerms.toLowerCase().includes(q) ||
          (inv.category && inv.category.toLowerCase().includes(q))
      );
    }

    // 2. Category filter
    if (selectedCategory !== 'all') {
      result = result.filter((inv) => inv.category === selectedCategory);
    }

    // 3. Status filter
    if (selectedStatusFilter === 'highPriority') {
      result = result.filter((inv) => {
        const days = calculateDaysRemaining(simulationDate, inv.dueDate);
        return inv.status !== 'Paid' && days < 5;
      });
    } else if (selectedStatusFilter === 'earlyDiscount') {
      result = result.filter((inv) => {
        if (!inv.hasEarlyDiscount || !inv.discountDeadline) return false;
        const days = calculateDaysRemaining(simulationDate, inv.discountDeadline);
        return inv.status !== 'Paid' && days >= 0;
      });
    } else if (selectedStatusFilter !== 'all') {
      result = result.filter((inv) => inv.status === selectedStatusFilter);
    }

    // 4. Sorting logic (Explicit prompt requirements)
    if (sortMethod === 'dueDate') {
      // "the one that is due first will be on top"
      result.sort((a, b) => {
        const daysA = calculateDaysRemaining(simulationDate, a.dueDate);
        const daysB = calculateDaysRemaining(simulationDate, b.dueDate);
        return daysA - daysB;
      });
    } else if (sortMethod === 'chronological') {
      // "chronologically (first incurred to most recent)" -> oldest issue date first
      result.sort((a, b) => {
        const dateA = new Date(a.issueDate).getTime();
        const dateB = new Date(b.issueDate).getTime();
        return dateA - dateB;
      });
    }

    return result;
  }, [invoices, searchQuery, selectedCategory, selectedStatusFilter, sortMethod, simulationDate]);

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 font-sans flex flex-col antialiased">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 animate-in slide-in-from-bottom-5 duration-200">
          <div className={`px-4 py-3 rounded-2xl shadow-xl border text-xs font-semibold flex items-center gap-2 ${
            toastMessage.type === 'error'
              ? 'bg-red-900 text-red-100 border-red-700'
              : 'bg-slate-900 text-white border-slate-800'
          }`}>
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>{toastMessage.text}</span>
          </div>
        </div>
      )}

      {/* Main Header */}
      <Header
        simulationDate={simulationDate}
        onSimulationDateChange={setSimulationDate}
        onOpenUpload={() => setIsUploadModalOpen(true)}
        onOpenManualAdd={() => setIsManualModalOpen(true)}
        onResetSamples={handleResetSamples}
        onDeleteAll={() => setIsDeleteAllModalOpen(true)}
        totalInvoicesCount={invoices.length}
        isLoadingSamples={isResetting}
      />

      {/* Page Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Simulation Date Information Banner */}
        <SimulationDateBanner
          simulationDate={simulationDate}
          onSimulationDateChange={setSimulationDate}
        />

        {/* High-Level Cash Flow Metrics Cards */}
        <CashFlowSummaryCards
          invoices={invoices}
          simulationDate={simulationDate}
        />

        {/* List Controls: Sort Method Switcher, Search & Filters */}
        <InvoiceListControls
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sortMethod={sortMethod}
          onSortMethodChange={setSortMethod}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          selectedStatusFilter={selectedStatusFilter}
          onStatusFilterChange={setSelectedStatusFilter}
          categories={categories}
          totalCount={invoices.length}
          filteredCount={processedInvoices.length}
          onOpenDeleteAll={() => setIsDeleteAllModalOpen(true)}
        />

        {/* Invoices List View Section */}
        {isLoading ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-xs flex flex-col items-center justify-center">
            <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mb-3" />
            <p className="text-sm font-semibold text-slate-700">Loading invoice database...</p>
          </div>
        ) : processedInvoices.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-xs flex flex-col items-center justify-center">
            <div className="p-4 bg-slate-100 text-slate-400 rounded-full mb-3">
              <FileX className="w-8 h-8" />
            </div>
            <h3 className="text-base font-bold text-slate-800">No invoices found</h3>
            <p className="text-xs text-slate-500 max-w-sm mt-1 mb-4">
              {searchQuery || selectedCategory !== 'all' || selectedStatusFilter !== 'all'
                ? 'Try adjusting your search query or clear your active filters.'
                : 'Your database is currently empty. Upload an invoice or load sample data.'}
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsUploadModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-4 h-4" /> Upload Invoice
              </button>
              <button
                onClick={handleResetSamples}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
              >
                Load Sample Invoices
              </button>
            </div>
          </div>
        ) : (
          <div id="invoice-list-container" className="space-y-3.5">
            {processedInvoices.map((inv) => (
              <InvoiceCardItem
                key={inv.id}
                invoice={inv}
                simulationDate={simulationDate}
                onSelectInvoice={(invoice) => setSelectedInvoice(invoice)}
                onDeleteInvoice={handleDeleteInvoice}
                onToggleStatus={handleToggleStatus}
              />
            ))}
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 py-6 text-center text-xs mt-12">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 CashFlow & Payment Optimizer • Gemini AI Multimodal Processing</p>
        </div>
      </footer>

      {/* Modals */}
      <InvoiceDetailModal
        invoice={selectedInvoice}
        simulationDate={simulationDate}
        onClose={() => setSelectedInvoice(null)}
        onDelete={handleDeleteInvoice}
        onToggleStatus={handleToggleStatus}
      />

      <UploadModal
        isOpen={isUploadModalOpen}
        simulationDate={simulationDate}
        onClose={() => setIsUploadModalOpen(false)}
        onInvoiceCreated={(created) => {
          if (Array.isArray(created)) {
            setInvoices((prev) => [...created, ...prev]);
            showToast(`Successfully extracted ${created.length} individual invoices from spreadsheet!`);
          } else {
            setInvoices((prev) => [created, ...prev]);
            showToast(`Successfully uploaded & extracted invoice for "${created.vendorName}"!`);
          }
        }}
      />

      <ManualAddModal
        isOpen={isManualModalOpen}
        simulationDate={simulationDate}
        onClose={() => setIsManualModalOpen(false)}
        onInvoiceCreated={(newInvoice) => {
          setInvoices((prev) => [newInvoice, ...prev]);
          showToast(`Invoice for "${newInvoice.vendorName}" saved to database.`);
        }}
      />

      <DeleteAllModal
        isOpen={isDeleteAllModalOpen}
        onClose={() => setIsDeleteAllModalOpen(false)}
        onConfirm={handleDeleteAll}
        totalCount={invoices.length}
        isDeleting={isDeletingAll}
      />

    </div>
  );
}

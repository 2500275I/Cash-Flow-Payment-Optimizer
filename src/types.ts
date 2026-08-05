export type InvoiceStatus = 'Unpaid' | 'Paid' | 'Scheduled';

export interface LineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Invoice {
  id: string;
  vendorName: string;
  invoiceNumber: string;
  totalAmount: number;
  currency: string;
  issueDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  paymentTerms: string;
  summary: string; // 1-sentence summary of invoice key details
  hasEarlyDiscount: boolean;
  discountPercentage?: number;
  discountAmount?: number;
  discountDeadline?: string; // YYYY-MM-DD
  category?: string;
  status: InvoiceStatus;
  fileName?: string;
  fileType?: string;
  fileSize?: number;
  fileDataUrl?: string; // Data URL for image/PDF preview or download
  lineItems?: LineItem[];
  notes?: string;
  createdAt: string;
}

export type SortMethod = 'chronological' | 'dueDate';

export interface CashFlowMetrics {
  totalOutstanding: number;
  highPriorityCount: number;
  potentialDiscountSavings: number;
  activeDiscountCount: number;
  totalPaid: number;
  overdueCount: number;
}

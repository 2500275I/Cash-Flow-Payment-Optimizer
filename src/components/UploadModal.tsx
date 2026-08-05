import React, { useState, useRef } from 'react';
import { X, Upload, FileText, CheckCircle2, AlertCircle, Loader2, Sparkles, File, Image as ImageIcon } from 'lucide-react';
import { Invoice } from '../types';

interface UploadModalProps {
  isOpen: boolean;
  simulationDate: string;
  onClose: () => void;
  onInvoiceCreated: (created: Invoice | Invoice[]) => void;
}

export const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  simulationDate,
  onClose,
  onInvoiceCreated,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (file: File) => {
    setSelectedFile(file);
    setErrorMessage(null);

    // Read file as Data URL for preview and base64 transmission
    const reader = new FileReader();
    reader.onload = (e) => {
      setFilePreviewUrl(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleSubmitUpload = async () => {
    if (!selectedFile || !filePreviewUrl) {
      setErrorMessage('Please select or drop an invoice file first.');
      return;
    }

    setIsUploading(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/invoices/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fileName: selectedFile.name,
          fileType: selectedFile.type,
          fileSize: selectedFile.size,
          fileDataUrl: filePreviewUrl,
          simulationDate: simulationDate,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to parse invoice file with AI');
      }

      if (Array.isArray(data.invoices) && data.invoices.length > 0) {
        onInvoiceCreated(data.invoices);
      } else {
        onInvoiceCreated(data.invoice);
      }
      onClose();
      // Reset local state
      setSelectedFile(null);
      setFilePreviewUrl(null);
    } catch (err: unknown) {
      console.error('Invoice AI upload error:', err);
      const msg = err instanceof Error ? err.message : 'Upload failed. Please check file and try again.';
      setErrorMessage(msg);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div id="upload-modal-backdrop" className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-600/30 text-indigo-400 rounded-xl border border-indigo-500/30">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                Upload Invoice File <Sparkles className="w-4 h-4 text-amber-400" />
              </h3>
              <p className="text-xs text-slate-400">
                Supports PDF, PNG, JPEG, XLSX, XLS, CSV & all documents
              </p>
            </div>
          </div>

          <button
            id="close-upload-modal-btn"
            onClick={onClose}
            disabled={isUploading}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          
          {/* Dropzone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer flex flex-col items-center justify-center ${
              isDragOver
                ? 'border-indigo-500 bg-indigo-50/60 scale-[1.01]'
                : selectedFile
                  ? 'border-emerald-400 bg-emerald-50/40'
                  : 'border-slate-300 bg-slate-50 hover:bg-slate-100/80 hover:border-indigo-400'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp,.xlsx,.xls,.csv,.doc,.docx,image/*,application/pdf,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFileChange(e.target.files[0])}
            />

            {selectedFile ? (
              <div className="flex flex-col items-center gap-2">
                <div className="p-3 bg-emerald-100 text-emerald-700 rounded-2xl border border-emerald-200">
                  {selectedFile.type.startsWith('image/') ? (
                    <ImageIcon className="w-8 h-8" />
                  ) : (
                    <FileText className="w-8 h-8" />
                  )}
                </div>
                <div className="text-center">
                  <p className="text-sm font-bold text-slate-800">{selectedFile.name}</p>
                  <p className="text-xs text-slate-500">
                    {(selectedFile.size / 1024).toFixed(1)} KB • {selectedFile.type || 'Document File'}
                  </p>
                </div>
                <span className="text-xs text-indigo-600 underline font-medium mt-1">
                  Click or drag to choose another file
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <div className="p-3 bg-indigo-100 text-indigo-600 rounded-2xl border border-indigo-200">
                  <Upload className="w-7 h-7" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Drag & drop invoice document or <span className="text-indigo-600 underline">browse</span>
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    PDF, PNG, JPEG, XLSX, XLS, CSV, WEBP & DOCX accepted
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* AI Extraction Banner */}
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-4 rounded-2xl border border-indigo-900/60 text-slate-200 text-xs flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <span className="font-semibold text-amber-300 block">Gemini AI Auto Extraction</span>
              <span>Automatically extracts vendor name, invoice amounts, issue dates, due dates, payment terms, early discount terms, and generates a 1-sentence summary.</span>
            </div>
          </div>

          {/* Error Message if any */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3">
          <button
            id="cancel-upload-btn"
            onClick={onClose}
            disabled={isUploading}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-200/80 transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            id="submit-ai-upload-btn"
            onClick={handleSubmitUpload}
            disabled={!selectedFile || isUploading}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold text-white transition-all shadow-md flex items-center gap-2 cursor-pointer ${
              !selectedFile || isUploading
                ? 'bg-slate-400 cursor-not-allowed opacity-70'
                : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/30'
            }`}
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>AI Extracting Invoice...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Extract & Save Invoice</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};

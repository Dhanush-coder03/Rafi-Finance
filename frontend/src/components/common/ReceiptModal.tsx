import React, { useRef } from 'react';
import { X, Printer, Download, CheckCircle, ShieldCheck } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  payment: any;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ isOpen, onClose, payment }) => {
  const receiptRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !payment) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();

    // Brand Header
    doc.setFontSize(22);
    doc.setTextColor(30, 64, 175); // Blue
    doc.text('RAFI FINANCE MANAGEMENT', 105, 20, { align: 'center' });

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('Registered Enterprise Finance & Micro-Lending Portal', 105, 27, { align: 'center' });
    doc.text('12 Anna Salai, Thousand Lights, Chennai, TN - 600006 | Support: +91 9840123456', 105, 33, { align: 'center' });

    doc.setDrawColor(200);
    doc.line(15, 38, 195, 38);

    // Receipt Meta
    doc.setFontSize(14);
    doc.setTextColor(0);
    doc.text('OFFICIAL PAYMENT RECEIPT', 105, 48, { align: 'center' });

    doc.setFontSize(10);
    doc.text(`Receipt ID: ${payment.paymentId}`, 20, 60);
    doc.text(`Date: ${new Date(payment.paymentDate).toLocaleDateString()}`, 150, 60);
    doc.text(`Loan ID: ${payment.loanId?.loanId || payment.loanId || 'N/A'}`, 20, 67);
    doc.text(`Payment Mode: ${payment.paymentMethod}`, 150, 67);
    doc.text(`Customer Name: ${payment.customerId?.fullName || payment.loanId?.customerName || 'Borrower'}`, 20, 74);
    doc.text(`Transaction Ref: ${payment.transactionReference || 'N/A'}`, 150, 74);

    // Financial Breakdown Table
    autoTable(doc, {
      startY: 85,
      head: [['Component', 'Allocation Amount (INR)']],
      body: [
        ['Principal Component', `Rs. ${payment.principalComponent?.toLocaleString() || 0}`],
        ['Interest Component', `Rs. ${payment.interestComponent?.toLocaleString() || 0}`],
        ['Penalty Component', `Rs. ${payment.penaltyComponent?.toLocaleString() || 0}`],
        ['TOTAL RECEIVED', `Rs. ${payment.amountReceived?.toLocaleString() || 0}`],
      ],
      theme: 'grid',
      headStyles: { fillColor: [30, 64, 175] },
      columnStyles: {
        0: { fontStyle: 'bold' },
        1: { halign: 'right', fontStyle: 'bold' },
      },
    });

    const finalY = (doc as any).lastAutoTable.finalY + 15;
    doc.text(`Collected By: ${payment.collectedBy || 'Admin'}`, 20, finalY);
    doc.text('Authorized Signatory: _________________________', 120, finalY);

    doc.setFontSize(8);
    doc.setTextColor(130);
    doc.text('This is a computer-generated official receipt. Thank you for your prompt repayment.', 105, finalY + 20, { align: 'center' });

    doc.save(`Rafi_Receipt_${payment.paymentId}.pdf`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm overflow-y-auto print:p-0 print:bg-white">
      <div className="glass-panel w-full max-w-xl p-5 sm:p-8 rounded-3xl border border-slate-700 shadow-2xl relative my-8 print:border-none print:shadow-none print:bg-white print:text-black">
        {/* Modal Controls - Hidden when printing */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6 print:hidden">
          <div className="flex items-center space-x-2 text-emerald-400">
            <CheckCircle className="w-5 h-5" />
            <h3 className="font-bold text-white text-sm">Official Receipt Generated</h3>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleDownloadPDF}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
            >
              <Download className="w-3.5 h-3.5" />
              <span>PDF</span>
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Receipt Body */}
        <div ref={receiptRef} className="space-y-6 text-xs text-slate-300 print:text-black">
          {/* Company Header */}
          <div className="text-center pb-4 border-b border-slate-800 print:border-black/20">
            <h2 className="text-xl font-black text-white print:text-black tracking-tight">
              RAFI FINANCE MANAGEMENT
            </h2>
            <p className="text-[11px] text-slate-400 print:text-slate-600 mt-0.5">
              12 Anna Salai, Thousand Lights, Chennai, TN - 600006
            </p>
            <p className="text-[10px] text-slate-500 print:text-slate-600 font-mono">
              Phone: +91 9840123456 | GSTIN: 33ABCDE1234F1Z5
            </p>
          </div>

          {/* Receipt Info Grid */}
          <div className="grid grid-cols-2 gap-3 text-xs bg-slate-900/60 p-4 rounded-xl border border-slate-800 print:bg-slate-100 print:border-black/10">
            <div>
              <span className="text-slate-500 block text-[10px] uppercase">Receipt Number</span>
              <span className="font-mono font-bold text-amber-400 print:text-blue-900">{payment.paymentId}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase">Payment Date</span>
              <span className="font-mono font-semibold text-white print:text-black">
                {new Date(payment.paymentDate).toLocaleDateString()}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase">Loan ID</span>
              <span className="font-mono font-semibold text-white print:text-black">
                {payment.loanId?.loanId || payment.loanId || 'N/A'}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase">Payment Mode</span>
              <span className="font-mono font-semibold text-white print:text-black uppercase">
                {payment.paymentMethod}
              </span>
            </div>
            <div className="col-span-2">
              <span className="text-slate-500 block text-[10px] uppercase">Borrower Name</span>
              <span className="font-bold text-white print:text-black text-sm">
                {payment.customerId?.fullName || payment.loanId?.customerName || 'Borrower'}
              </span>
            </div>
          </div>

          {/* Component Allocation Table */}
          <div className="rounded-xl overflow-hidden border border-slate-800 print:border-black/20">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-400 print:bg-slate-200 print:text-black font-semibold">
                <tr>
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-3 text-right">Amount (INR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 print:divide-black/10 font-mono">
                <tr>
                  <td className="py-2.5 px-3 text-slate-300 print:text-black">Principal Component Repaid</td>
                  <td className="py-2.5 px-3 text-right font-semibold text-white print:text-black">
                    ₹{payment.principalComponent?.toLocaleString() || 0}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 text-slate-300 print:text-black">Interest Component Repaid</td>
                  <td className="py-2.5 px-3 text-right font-semibold text-teal-400 print:text-black">
                    ₹{payment.interestComponent?.toLocaleString() || 0}
                  </td>
                </tr>
                {payment.penaltyComponent > 0 && (
                  <tr>
                    <td className="py-2.5 px-3 text-slate-300 print:text-black">Penalty Fee Cleared</td>
                    <td className="py-2.5 px-3 text-right font-semibold text-amber-400 print:text-black">
                      ₹{payment.penaltyComponent?.toLocaleString() || 0}
                    </td>
                  </tr>
                )}
                <tr className="bg-slate-900/90 print:bg-slate-200/60 font-bold text-sm">
                  <td className="py-3 px-3 text-white print:text-black">TOTAL AMOUNT RECEIVED</td>
                  <td className="py-3 px-3 text-right text-emerald-400 print:text-blue-900">
                    ₹{payment.amountReceived?.toLocaleString() || 0}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Signatures */}
          <div className="pt-6 flex items-end justify-between border-t border-slate-800 print:border-black/20">
            <div>
              <p className="text-[10px] text-slate-500 print:text-slate-600">Collected by: {payment.collectedBy || 'Admin'}</p>
              <div className="flex items-center space-x-1 text-emerald-500 text-[10px] mt-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verified by Rafi Finance Secure Ledger</span>
              </div>
            </div>

            <div className="text-right">
              <div className="h-8 border-b border-slate-700 print:border-black w-40" />
              <p className="text-[10px] text-slate-400 print:text-black mt-1">Authorized Signature</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { useApp } from '../context';
import { Payment } from '../types';
import { IndianRupee, Plus, Filter, Download, Eye, Calendar, MapPin, User, FileText, X } from 'lucide-react';

const Payments: React.FC = () => {
  const { payments, tenants, getTenantName, getPropertyTitle, addPayment } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [monthFilter, setMonthFilter] = useState('');

  const filteredPayments = monthFilter 
    ? payments.filter(p => p.date.startsWith(monthFilter))
    : payments;

  const handleExportCSV = () => {
    const headers = ['Date', 'Tenant', 'Property', 'Type', 'Method', 'Amount', 'Notes'];
    const rows = filteredPayments.map(p => [
      p.date,
      getTenantName(p.tenantId),
      getPropertyTitle(p.propertyId),
      p.type,
      p.method,
      p.amount,
      p.notes || ''
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
        + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `payments_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleViewReceipt = (payment: Payment) => {
    setSelectedPayment(payment);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Payments & Receipts</h1>
        <div className="flex flex-wrap gap-2">
           <input 
              type="month"
              className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
          />
          <button 
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-4 py-2 bg-transparent border border-slate-600 dark:border-slate-500 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <Download size={18} />
            Export CSV
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 shadow-lg shadow-indigo-500/30"
          >
            <Plus size={18} />
            Record Payment
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 text-xs uppercase text-slate-500 dark:text-slate-400 font-semibold tracking-wider">
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Tenant</th>
                <th className="px-6 py-4">Property</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Method</th>
                <th className="px-6 py-4 text-right">Amount</th>
                <th className="px-6 py-4 text-center">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
              {filteredPayments.map(payment => (
                <tr key={payment.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition-colors">
                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{payment.date}</td>
                  <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                    {getTenantName(payment.tenantId)}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                    {getPropertyTitle(payment.propertyId)}
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600">
                        {payment.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{payment.method}</td>
                  <td className="px-6 py-4 text-right font-bold text-slate-900 dark:text-white">
                    ₹{payment.amount.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button 
                        onClick={() => handleViewReceipt(payment)}
                        className="px-3 py-1 text-indigo-400 hover:text-indigo-300 border border-indigo-500/30 rounded text-xs font-medium hover:bg-indigo-500/10 transition-colors"
                    >
                        View
                    </button>
                  </td>
                </tr>
              ))}
              {filteredPayments.length === 0 && (
                <tr>
                    <td colSpan={7} className="text-center py-8 text-slate-500 dark:text-slate-400">
                        No payments found for the selected period.
                    </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <RecordPaymentModal tenants={tenants} onClose={() => setIsModalOpen(false)} onAdd={addPayment} />
      )}

      {selectedPayment && (
        <ReceiptModal 
            payment={selectedPayment} 
            tenantName={getTenantName(selectedPayment.tenantId)}
            propertyName={getPropertyTitle(selectedPayment.propertyId)}
            onClose={() => setSelectedPayment(null)} 
        />
      )}
    </div>
  );
};

const ReceiptModal: React.FC<{
    payment: Payment;
    tenantName: string;
    propertyName: string;
    onClose: () => void;
}> = ({ payment, tenantName, propertyName, onClose }) => {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in border border-slate-200 dark:border-slate-700">
                <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <FileText size={18} className="text-indigo-500" /> Payment Receipt
                    </h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                        <X size={20} />
                    </button>
                </div>
                
                <div className="p-6 space-y-6">
                    <div className="text-center pb-6 border-b border-dashed border-slate-200 dark:border-slate-700">
                        <p className="text-sm text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">Total Paid</p>
                        <p className="text-3xl font-bold text-slate-900 dark:text-white">₹{payment.amount.toLocaleString()}</p>
                        <span className="inline-block mt-2 px-3 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs font-bold rounded-full uppercase tracking-wider">
                            Paid Successfully
                        </span>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-start gap-3">
                            <Calendar className="text-slate-400 mt-0.5" size={16} />
                            <div>
                                <p className="text-xs text-slate-500 dark:text-slate-400">Date & Time</p>
                                <p className="text-sm font-medium text-slate-800 dark:text-white">{payment.date} <span className="text-slate-400 text-xs ml-1">(Recorded)</span></p>
                            </div>
                        </div>

                         <div className="flex items-start gap-3">
                            <User className="text-slate-400 mt-0.5" size={16} />
                            <div>
                                <p className="text-xs text-slate-500 dark:text-slate-400">Tenant</p>
                                <p className="text-sm font-medium text-slate-800 dark:text-white">{tenantName}</p>
                            </div>
                        </div>

                         <div className="flex items-start gap-3">
                            <MapPin className="text-slate-400 mt-0.5" size={16} />
                            <div>
                                <p className="text-xs text-slate-500 dark:text-slate-400">Property</p>
                                <p className="text-sm font-medium text-slate-800 dark:text-white">{propertyName}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Payment Type</p>
                                <p className="text-sm font-medium text-slate-800 dark:text-white">{payment.type}</p>
                            </div>
                             <div>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Method</p>
                                <p className="text-sm font-medium text-slate-800 dark:text-white">{payment.method}</p>
                            </div>
                        </div>

                         {payment.notes && (
                            <div className="bg-slate-50 dark:bg-slate-700/30 p-3 rounded-lg text-sm text-slate-600 dark:text-slate-300 italic">
                                "{payment.notes}"
                            </div>
                        )}
                    </div>
                    
                    <div className="text-xs text-slate-400 text-center pt-2">
                        Transaction ID: {payment.id}
                    </div>
                </div>
            </div>
        </div>
    );
};

export const RecordPaymentModal: React.FC<{ 
    tenants: any[], 
    initialData?: Partial<Payment>,
    onClose: () => void, 
    onAdd: (p: Payment) => void 
}> = ({ tenants, initialData, onClose, onAdd }) => {
    const [formData, setFormData] = useState<Partial<Payment>>(initialData || {
        tenantId: '',
        date: new Date().toISOString().split('T')[0],
        amount: 0,
        type: 'Rent',
        method: 'UPI',
        notes: ''
    });

    const activeTenants = tenants.filter(t => t.status === 'Active');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.tenantId || !formData.amount) return;

        const tenant = tenants.find(t => t.id === formData.tenantId);

        onAdd({
            id: Math.random().toString(36).substr(2, 9),
            tenantId: formData.tenantId,
            propertyId: tenant ? tenant.propertyId : '',
            date: formData.date!,
            amount: Number(formData.amount),
            type: formData.type as any,
            method: formData.method as any,
            notes: formData.notes
        });
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-fade-in">
                <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-white">Record Payment</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">&times;</button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Select Tenant</label>
                        <select 
                            required
                            disabled={!!initialData?.tenantId}
                            className={`w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white ${initialData?.tenantId ? 'opacity-70' : ''}`}
                            value={formData.tenantId}
                            onChange={e => setFormData({...formData, tenantId: e.target.value})}
                        >
                            <option value="">-- Search Tenant --</option>
                            {activeTenants.map(t => (
                                <option key={t.id} value={t.id}>{t.fullName}</option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Amount (₹)</label>
                            <input 
                                type="number" required
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                                value={formData.amount}
                                onChange={e => setFormData({...formData, amount: Number(e.target.value)})}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Date</label>
                            <input 
                                type="date" required
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                                value={formData.date}
                                onChange={e => setFormData({...formData, date: e.target.value})}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                         <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Payment Type</label>
                            <select 
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                                value={formData.type}
                                onChange={e => setFormData({...formData, type: e.target.value as any})}
                            >
                                <option value="Rent">Rent</option>
                                <option value="Maintenance">Maintenance</option>
                                <option value="Electricity">Electricity</option>
                                <option value="Security Deposit">Security Deposit</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Method</label>
                            <select 
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                                value={formData.method}
                                onChange={e => setFormData({...formData, method: e.target.value as any})}
                            >
                                <option value="UPI">UPI</option>
                                <option value="Cash">Cash</option>
                                <option value="Bank Transfer">Bank Transfer</option>
                                <option value="Cheque">Cheque</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Notes</label>
                        <textarea 
                            rows={2}
                            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                            value={formData.notes}
                            onChange={e => setFormData({...formData, notes: e.target.value})}
                            placeholder="Optional notes (e.g. Oct Rent + Arrears)"
                        />
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Record Payment</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Payments;
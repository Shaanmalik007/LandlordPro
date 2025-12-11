import React, { useState, useEffect } from 'react';
import { useApp } from '../context';
import { ElectricityBill } from '../types';
import { Zap, Calculator, Calendar, LayoutGrid, List, Edit2, Trash2, AlertTriangle, X } from 'lucide-react';

const getCurrentMonth = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
};

const Electricity: React.FC = () => {
  const { properties, bills, tenants, addBill, updateBill, deleteBill, getPropertyTitle } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [monthFilter, setMonthFilter] = useState(getCurrentMonth());
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [billToEdit, setBillToEdit] = useState<ElectricityBill | undefined>(undefined);
  const [billToDelete, setBillToDelete] = useState<string | null>(null);

  const getActiveTenantName = (propertyId: string) => {
    const tenant = tenants.find(t => t.propertyId === propertyId && t.status === 'Active');
    return tenant ? tenant.fullName : null;
  };

  const filteredBills = monthFilter 
    ? bills.filter(b => b.billingDate.startsWith(monthFilter))
    : bills;

  const handleEdit = (bill: ElectricityBill) => {
    setBillToEdit(bill);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (id: string) => {
    setBillToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (billToDelete) {
        deleteBill(billToDelete);
        setIsDeleteModalOpen(false);
        setBillToDelete(null);
    }
  };

  const handleSaveBill = (bill: ElectricityBill) => {
    if (billToEdit) {
        updateBill(bill);
    } else {
        addBill(bill);
    }
  };

  const openAddModal = () => {
    setBillToEdit(undefined);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <Zap className="text-amber-500" fill="currentColor" /> 
                Electricity Billing
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Manage bi-monthly utility bills</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
             <div className="flex bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-600 p-1">
                <button 
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}
                >
                    <LayoutGrid size={18} />
                </button>
                <button 
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded-md transition-colors ${viewMode === 'list' ? 'bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}
                >
                    <List size={18} />
                </button>
            </div>

            <div className="flex gap-2">
                 <input 
                    type="month"
                    className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                    value={monthFilter}
                    onChange={(e) => setMonthFilter(e.target.value)}
                />
                <button 
                    onClick={openAddModal}
                    className="flex items-center gap-2 bg-amber-500 text-white px-4 py-2 rounded-lg hover:bg-amber-600 transition-colors whitespace-nowrap"
                >
                    <Calculator size={18} />
                    <span className="hidden sm:inline">Calculate Bill</span>
                    <span className="sm:hidden">Calc</span>
                </button>
            </div>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBills.map(bill => (
                <div key={bill.id} className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow relative group">
                    <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleEdit(bill)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-700 rounded-md">
                            <Edit2 size={16} />
                        </button>
                        <button onClick={() => handleDeleteClick(bill.id)} className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-700 rounded-md">
                            <Trash2 size={16} />
                        </button>
                    </div>

                    <div className="flex justify-between items-start mb-4 pr-16">
                        <h3 className="font-bold text-lg text-slate-800 dark:text-white truncate">{getPropertyTitle(bill.propertyId)}</h3>
                        {getActiveTenantName(bill.propertyId) && (
                            <span className="shrink-0 px-2 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 text-xs font-medium rounded-md">
                                {getActiveTenantName(bill.propertyId)?.split(' ')[0]}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-sm mb-6">
                        <Calendar size={14} />
                        <span>{bill.billingDate}</span>
                    </div>

                    <div className="flex gap-4 mb-6">
                        <div className="flex-1 bg-slate-50 dark:bg-slate-700/50 p-3 rounded-lg border border-slate-100 dark:border-slate-600">
                            <span className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Previous</span>
                            <span className="block font-mono font-semibold text-slate-700 dark:text-slate-200">{bill.prevReading}</span>
                        </div>
                         <div className="flex-1 bg-slate-50 dark:bg-slate-700/50 p-3 rounded-lg border border-slate-100 dark:border-slate-600">
                            <span className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Current</span>
                            <span className="block font-mono font-semibold text-slate-700 dark:text-slate-200">{bill.currReading}</span>
                        </div>
                    </div>

                    <div className="flex justify-between items-end pt-4 border-t border-slate-100 dark:border-slate-700">
                        <div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">Units: {bill.unitsConsumed} @ ₹{bill.ratePerUnit}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Total Bill</p>
                            <p className="text-2xl font-bold text-slate-900 dark:text-white">₹{bill.totalAmount}</p>
                        </div>
                    </div>
                </div>
            ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700 text-xs uppercase text-slate-500 dark:text-slate-400 font-semibold">
                            <th className="px-6 py-4">Date</th>
                            <th className="px-6 py-4">Property</th>
                            <th className="px-6 py-4">Tenant</th>
                            <th className="px-6 py-4">Readings (Prev/Curr)</th>
                            <th className="px-6 py-4">Units</th>
                            <th className="px-6 py-4 text-right">Amount</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                        {filteredBills.map(bill => (
                            <tr key={bill.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/50 transition-colors">
                                <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{bill.billingDate}</td>
                                <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">{getPropertyTitle(bill.propertyId)}</td>
                                <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{getActiveTenantName(bill.propertyId) || '-'}</td>
                                <td className="px-6 py-4 text-sm font-mono text-slate-600 dark:text-slate-300">
                                    {bill.prevReading} / {bill.currReading}
                                </td>
                                <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                                    {bill.unitsConsumed}
                                </td>
                                <td className="px-6 py-4 text-right font-medium text-slate-900 dark:text-white">
                                    ₹{bill.totalAmount}
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex justify-end gap-2">
                                        <button onClick={() => handleEdit(bill)} className="p-1.5 text-slate-400 hover:text-indigo-600 bg-transparent hover:bg-indigo-50 dark:hover:bg-slate-700 rounded-md transition-colors">
                                            <Edit2 size={16} />
                                        </button>
                                        <button onClick={() => handleDeleteClick(bill.id)} className="p-1.5 text-slate-400 hover:text-rose-600 bg-transparent hover:bg-rose-50 dark:hover:bg-slate-700 rounded-md transition-colors">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
      )}

      {filteredBills.length === 0 && (
            <div className="py-12 text-center text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
            <Zap className="mx-auto mb-3 text-slate-300 dark:text-slate-600" size={48} />
            <p>No electricity bills found{monthFilter ? ' for selected month' : ''}.</p>
        </div>
      )}

      {isModalOpen && (
        <BillCalculatorModal 
            properties={properties} 
            bills={bills}
            initialData={billToEdit}
            onClose={() => setIsModalOpen(false)} 
            onSave={handleSaveBill} 
        />
      )}

      {isDeleteModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-sm overflow-hidden animate-fade-in p-6">
                <div className="flex justify-center mb-4">
                    <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center text-rose-600 dark:text-rose-400">
                        <AlertTriangle size={24} />
                    </div>
                </div>
                <h3 className="text-lg font-bold text-center text-slate-900 dark:text-white mb-2">Delete Bill?</h3>
                <p className="text-center text-slate-500 dark:text-slate-400 text-sm mb-6">
                    Are you sure you want to delete this electricity bill? This action cannot be undone and will adjust the tenant's balance.
                </p>
                <div className="flex gap-3">
                    <button 
                        onClick={() => setIsDeleteModalOpen(false)} 
                        className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={confirmDelete} 
                        className="flex-1 px-4 py-2 bg-rose-600 text-white rounded-lg hover:bg-rose-700"
                    >
                        Delete
                    </button>
                </div>
            </div>
          </div>
      )}
    </div>
  );
};

const BillCalculatorModal: React.FC<{ 
    properties: any[], 
    bills: ElectricityBill[],
    initialData?: ElectricityBill,
    onClose: () => void, 
    onSave: (b: ElectricityBill) => void 
}> = ({ properties, bills, initialData, onClose, onSave }) => {
    const [propertyId, setPropertyId] = useState(initialData?.propertyId || '');
    const [prevReading, setPrevReading] = useState<number | ''>(initialData?.prevReading ?? '');
    const [currReading, setCurrReading] = useState<number | ''>(initialData?.currReading ?? '');
    const [rate, setRate] = useState<number>(initialData?.ratePerUnit || 8);
    const [billingDate, setBillingDate] = useState(initialData?.billingDate || new Date().toISOString().split('T')[0]);
    
    // Auto-fill previous reading only if adding new bill and property selected
    useEffect(() => {
        if (!initialData && propertyId) {
            const propertyBills = bills.filter(b => b.propertyId === propertyId);
            if (propertyBills.length > 0) {
                // Find latest bill by date
                const latestBill = propertyBills.sort((a, b) => b.billingDate.localeCompare(a.billingDate))[0];
                if (latestBill) {
                    setPrevReading(latestBill.currReading);
                }
            } else {
                setPrevReading('');
            }
        }
    }, [propertyId, bills, initialData]);

    // Derived state
    const units = (typeof currReading === 'number' && typeof prevReading === 'number') 
        ? Math.max(0, currReading - prevReading) 
        : 0;
    
    const total = units * rate;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!propertyId || prevReading === '' || currReading === '') return;

        onSave({
            id: initialData?.id || Math.random().toString(36).substr(2, 9),
            propertyId,
            prevReading: Number(prevReading),
            currReading: Number(currReading),
            ratePerUnit: rate,
            unitsConsumed: units,
            totalAmount: total,
            billingDate: billingDate,
            isPaid: initialData?.isPaid || false
        });
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-fade-in">
                <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                        {initialData ? 'Edit Bill' : 'Calculate Electricity Bill'}
                    </h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Property</label>
                        <select 
                            required
                            disabled={!!initialData}
                            className={`w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500 ${initialData ? 'opacity-70 cursor-not-allowed' : ''}`}
                            value={propertyId}
                            onChange={e => setPropertyId(e.target.value)}
                        >
                            <option value="">-- Select Property --</option>
                            {properties.map(p => (
                                <option key={p.id} value={p.id}>{p.title}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Billing Date</label>
                        <input 
                            type="date" required
                            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                            value={billingDate}
                            onChange={e => setBillingDate(e.target.value)}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Previous Reading</label>
                            <input 
                                type="number" required
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                                value={prevReading}
                                onChange={e => setPrevReading(Number(e.target.value))}
                                placeholder="e.g. 12000"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Current Reading</label>
                            <input 
                                type="number" required
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                                value={currReading}
                                onChange={e => setCurrReading(Number(e.target.value))}
                                placeholder="e.g. 12200"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Rate per Unit (₹)</label>
                        <input 
                            type="number" required
                            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                            value={rate}
                            onChange={e => setRate(Number(e.target.value))}
                        />
                    </div>

                    {/* Preview Section */}
                    <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-lg border border-amber-100 dark:border-amber-900/40 space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-600 dark:text-slate-400">Units Consumed:</span>
                            <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{units} kWh</span>
                        </div>
                        <div className="flex justify-between text-lg font-bold border-t border-amber-200 dark:border-amber-900/40 pt-2">
                            <span className="text-amber-800 dark:text-amber-500">Total Payable:</span>
                            <span className="text-amber-900 dark:text-amber-400">₹{total.toFixed(2)}</span>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600">
                            {initialData ? 'Update Bill' : 'Save Bill'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Electricity;
import React, { useState } from 'react';
import { useApp } from '../context';
import { Property } from '../types';
import { Plus, MapPin, Edit2, Home, User } from 'lucide-react';

const Properties: React.FC = () => {
  const { properties, addProperty, updateProperty, tenants } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [propertyToEdit, setPropertyToEdit] = useState<Property | undefined>(undefined);
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'All' | 'Occupied' | 'Vacant'>('All');

  const filteredProperties = properties.filter(p => filter === 'All' || p.status === filter);

  const handleEdit = (e: React.MouseEvent, property: Property) => {
    e.stopPropagation();
    setPropertyToEdit(property);
    setIsModalOpen(true);
  };

  const openAddModal = () => {
    setPropertyToEdit(undefined);
    setIsModalOpen(true);
  };

  const handleSave = (property: Property) => {
    if (propertyToEdit) {
        updateProperty(property);
    } else {
        addProperty(property);
    }
  };

  // Helper to find tenant for property
  const getTenantName = (propertyId: string) => {
    const tenant = tenants.find(t => t.propertyId === propertyId && t.status === 'Active');
    return tenant ? tenant.fullName : null;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Properties</h1>
        <div className="flex gap-2">
          <select 
            className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
          >
            <option value="All">All Status</option>
            <option value="Occupied">Occupied</option>
            <option value="Vacant">Vacant</option>
          </select>
          <button 
            onClick={openAddModal}
            className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <Plus size={18} />
            Add Property
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProperties.map(property => (
          <div 
            key={property.id}
            onClick={() => setSelectedPropertyId(property.id)}
            className={`
                bg-white dark:bg-slate-800 rounded-xl overflow-hidden cursor-pointer transition-all duration-200
                border-2 ${selectedPropertyId === property.id ? 'border-indigo-400 dark:border-indigo-500 shadow-md' : 'border-slate-100 dark:border-slate-700 hover:shadow-lg'}
            `}
          >
            {/* Image Placeholder */}
            <div className="h-48 bg-slate-100 dark:bg-slate-700/50 relative flex items-center justify-center">
                <Home size={64} className="text-slate-300 dark:text-slate-600 stroke-1" />
                
                {/* Status Badge */}
                <div className="absolute top-4 right-4">
                    <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                        property.status === 'Occupied' 
                        ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400' 
                        : 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400'
                    }`}>
                        {property.status}
                    </span>
                </div>

                {/* Edit Button (Responsive) */}
                <button 
                    onClick={(e) => handleEdit(e, property)}
                    className="absolute top-4 left-4 p-2 bg-white/90 dark:bg-slate-800/90 rounded-lg text-slate-500 hover:text-indigo-600 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Edit Property"
                >
                    <Edit2 size={16} />
                </button>
            </div>

            {/* Content */}
            <div className="p-5">
                <div className="flex justify-between items-start">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1 truncate flex-1">{property.title}</h3>
                    <button 
                         onClick={(e) => handleEdit(e, property)}
                         className="text-slate-400 hover:text-indigo-500"
                    >
                        <Edit2 size={16} />
                    </button>
                </div>
                
                <div className="flex items-start gap-1.5 text-slate-500 dark:text-slate-400 text-sm mb-4">
                    <MapPin size={16} className="mt-0.5 shrink-0" />
                    <p className="line-clamp-1">{property.address}</p>
                </div>

                {/* Tenant Name if Occupied */}
                {property.status === 'Occupied' && (
                    <div className="flex items-center gap-2 mb-4 p-2 bg-slate-50 dark:bg-slate-700/30 rounded-lg">
                        <User size={14} className="text-indigo-500" />
                        <span className="text-sm text-slate-700 dark:text-slate-300 font-medium">
                            {getTenantName(property.id) || 'Tenant assigned'}
                        </span>
                    </div>
                )}

                <div className="h-px bg-slate-100 dark:bg-slate-700 w-full my-4"></div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <p className="text-slate-500 dark:text-slate-400 text-xs mb-1">Monthly Rent</p>
                        <p className="font-bold text-slate-900 dark:text-white">₹{property.monthlyRent.toLocaleString()}</p>
                    </div>
                    <div>
                        <p className="text-slate-500 dark:text-slate-400 text-xs mb-1">Deposit</p>
                        <p className="font-bold text-slate-900 dark:text-white">₹{property.securityDeposit.toLocaleString()}</p>
                    </div>
                </div>
            </div>
          </div>
        ))}
        
        {filteredProperties.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
            <Home className="mx-auto mb-3 text-slate-300 dark:text-slate-600" size={48} />
            <p>No properties found matching your filter.</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <PropertyModal 
            initialData={propertyToEdit}
            onClose={() => setIsModalOpen(false)} 
            onSave={handleSave} 
        />
      )}
    </div>
  );
};

const PropertyModal: React.FC<{ 
    initialData?: Property;
    onClose: () => void; 
    onSave: (p: Property) => void 
}> = ({ initialData, onClose, onSave }) => {
  const [formData, setFormData] = useState<Partial<Property>>(initialData || {
    title: '',
    address: '',
    monthlyRent: 0,
    maintenance: 0,
    securityDeposit: 0,
    status: 'Vacant',
    notes: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.address) return;
    
    onSave({
      id: initialData?.id || Math.random().toString(36).substr(2, 9),
      title: formData.title,
      address: formData.address,
      monthlyRent: Number(formData.monthlyRent),
      maintenance: Number(formData.maintenance),
      securityDeposit: Number(formData.securityDeposit),
      status: formData.status as 'Occupied' | 'Vacant',
      notes: formData.notes
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-fade-in">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">
            {initialData ? 'Edit Property' : 'Add New Property'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">&times;</button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Property Title</label>
            <input 
              type="text" 
              required
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
              placeholder="e.g. Sunset Apartment 401"
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Address</label>
            <textarea 
              required
              rows={2}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
              placeholder="Full address"
              value={formData.address}
              onChange={e => setFormData({...formData, address: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Monthly Rent (₹)</label>
              <input 
                type="number" 
                required
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                value={formData.monthlyRent}
                onChange={e => setFormData({...formData, monthlyRent: Number(e.target.value)})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Maintenance (₹)</label>
              <input 
                type="number" 
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                value={formData.maintenance}
                onChange={e => setFormData({...formData, maintenance: Number(e.target.value)})}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Security Deposit (₹)</label>
              <input 
                type="number" 
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                value={formData.securityDeposit}
                onChange={e => setFormData({...formData, securityDeposit: Number(e.target.value)})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Status</label>
              <select 
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                value={formData.status}
                onChange={e => setFormData({...formData, status: e.target.value as any})}
              >
                <option value="Vacant">Vacant</option>
                <option value="Occupied">Occupied</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Notes (Optional)</label>
            <textarea 
              rows={2}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
              value={formData.notes}
              onChange={e => setFormData({...formData, notes: e.target.value})}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">
            <button 
              type="button" 
              onClick={onClose}
              className="px-4 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-sm"
            >
              {initialData ? 'Update Property' : 'Save Property'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Properties;
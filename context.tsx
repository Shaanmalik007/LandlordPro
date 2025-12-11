import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { Property, Tenant, Payment, ElectricityBill, UserProfile, Notification } from './types';
import { MOCK_PROPERTIES, MOCK_TENANTS, MOCK_PAYMENTS, MOCK_BILLS } from './constants';

interface AppContextType {
  user: UserProfile;
  properties: Property[];
  tenants: Tenant[];
  payments: Payment[];
  bills: ElectricityBill[];
  notifications: Notification[];
  darkMode: boolean;
  updateUser: (user: UserProfile) => void;
  addProperty: (property: Property) => void;
  updateProperty: (property: Property) => void;
  deleteProperty: (id: string) => void;
  addTenant: (tenant: Tenant) => void;
  updateTenant: (tenant: Tenant) => void;
  addPayment: (payment: Payment) => void;
  addBill: (bill: ElectricityBill) => void;
  updateBill: (bill: ElectricityBill) => void;
  deleteBill: (id: string) => void;
  getTenantName: (id: string) => string;
  getPropertyTitle: (id: string) => string;
  toggleDarkMode: () => void;
  markNotificationRead: (id: string) => void;
  snoozeNotification: (id: string, untilDate: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile>({
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+91 98765 43210',
    avatar: undefined,
    whatsappNotifications: false
  });
  const [properties, setProperties] = useState<Property[]>(MOCK_PROPERTIES);
  const [tenants, setTenants] = useState<Tenant[]>(MOCK_TENANTS);
  const [payments, setPayments] = useState<Payment[]>(MOCK_PAYMENTS);
  const [bills, setBills] = useState<ElectricityBill[]>(MOCK_BILLS);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (darkMode) {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Enhanced Check for rent due notifications & Auto-clear paid ones
  useEffect(() => {
    const checkRentDue = () => {
        const today = new Date();
        const currentMonth = today.getMonth();
        const currentYear = today.getFullYear();
        
        setNotifications(prev => {
            let nextNotifications = [...prev];
            const activeNotificationIds = new Set(nextNotifications.map(n => n.id));

            // 1. Add notifications for unpaid rent
            tenants.forEach(tenant => {
                if (tenant.status !== 'Active') return;

                const leaseStart = new Date(tenant.leaseStart);
                const dueDay = leaseStart.getDate();
                
                // If today is past due day
                if (today.getDate() >= dueDay) {
                    // Check if payment exists for this month/year
                    const hasPaid = payments.some(p => {
                        const pDate = new Date(p.date);
                        return p.tenantId === tenant.id && 
                               p.type === 'Rent' &&
                               pDate.getMonth() === currentMonth &&
                               pDate.getFullYear() === currentYear;
                    });

                    if (!hasPaid) {
                        const notifId = `rent-due-${tenant.id}-${currentMonth}-${currentYear}`;
                        // Avoid duplicates
                        if (!activeNotificationIds.has(notifId)) {
                            const property = properties.find(p => p.id === tenant.propertyId);
                            const rentAmount = property ? property.monthlyRent : 0;

                            nextNotifications.push({
                                id: notifId,
                                tenantId: tenant.id,
                                propertyId: tenant.propertyId,
                                title: 'Rent Due',
                                message: `Rent of ₹${rentAmount.toLocaleString()} is due for ${tenant.fullName}`,
                                date: today.toISOString().split('T')[0],
                                type: 'Rent',
                                isRead: false,
                                amount: rentAmount
                            });
                        }
                    }
                }
            });

            // 2. Remove notifications if payment is found (Auto-clear)
            nextNotifications = nextNotifications.filter(n => {
                // If it's a rent notification, verify it's still unpaid
                if (n.type === 'Rent' && n.tenantId) {
                    const parts = n.id.split('-');
                    // ID format: rent-due-{tenantId}-{month}-{year}
                    if (parts.length >= 4) {
                        const nMonth = parseInt(parts[parts.length - 2]);
                        const nYear = parseInt(parts[parts.length - 1]);
                        
                        const isPaid = payments.some(p => {
                            const pDate = new Date(p.date);
                            return p.tenantId === n.tenantId && 
                                   p.type === 'Rent' &&
                                   pDate.getMonth() === nMonth &&
                                   pDate.getFullYear() === nYear;
                        });

                        // If paid, remove this notification (return false)
                        if (isPaid) return false;
                    }
                }
                return true;
            });

            // Only update state if something changed to avoid render loops
            if (JSON.stringify(nextNotifications) !== JSON.stringify(prev)) {
                return nextNotifications;
            }
            return prev;
        });
    };

    checkRentDue();
  }, [tenants, payments, properties]);

  const toggleDarkMode = () => setDarkMode(prev => !prev);

  const updateUser = (updatedUser: UserProfile) => {
    setUser(updatedUser);
  };

  const addProperty = (property: Property) => {
    setProperties((prev) => [property, ...prev]);
  };

  const updateProperty = (updatedProperty: Property) => {
    setProperties(prev => prev.map(p => p.id === updatedProperty.id ? updatedProperty : p));
  };

  const deleteProperty = (id: string) => {
    setProperties(prev => prev.filter(p => p.id !== id));
  };

  const addTenant = (tenant: Tenant) => {
    let initialBalance = tenant.balance;
    if (initialBalance === 0) {
        const property = properties.find(p => p.id === tenant.propertyId);
        if (property && tenant.leaseStart) {
             const start = new Date(tenant.leaseStart);
             const now = new Date();
             let months = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
             if (months > 0) {
                 initialBalance = months * property.monthlyRent;
             }
        }
    }
    const newTenant = { ...tenant, balance: initialBalance };
    setTenants((prev) => [newTenant, ...prev]);
    setProperties(prev => prev.map(p => p.id === tenant.propertyId ? { ...p, status: 'Occupied' } : p));
  };

  const updateTenant = (updatedTenant: Tenant) => {
    setTenants(prev => prev.map(t => t.id === updatedTenant.id ? updatedTenant : t));
  };

  const addPayment = (payment: Payment) => {
    setPayments((prev) => [payment, ...prev]);
    if (payment.type === 'Rent') {
      setTenants(prev => prev.map(t => 
        t.id === payment.tenantId ? { ...t, balance: t.balance - payment.amount } : t
      ));
    }
  };

  const addBill = (bill: ElectricityBill) => {
    setBills((prev) => [bill, ...prev]);
    const activeTenant = tenants.find(t => t.propertyId === bill.propertyId && t.status === 'Active');
    if (activeTenant) {
      setTenants(prev => prev.map(t => 
        t.id === activeTenant.id ? { ...t, balance: t.balance + bill.totalAmount } : t
      ));
    }
  };

  const updateBill = (updatedBill: ElectricityBill) => {
    const oldBill = bills.find(b => b.id === updatedBill.id);
    const diff = oldBill ? updatedBill.totalAmount - oldBill.totalAmount : 0;
    setBills(prev => prev.map(b => b.id === updatedBill.id ? updatedBill : b));
    if (diff !== 0) {
        const activeTenant = tenants.find(t => t.propertyId === updatedBill.propertyId && t.status === 'Active');
        if (activeTenant) {
             setTenants(prev => prev.map(t => 
                t.id === activeTenant.id ? { ...t, balance: t.balance + diff } : t
            ));
        }
    }
  };

  const deleteBill = (id: string) => {
    const bill = bills.find(b => b.id === id);
    if (bill) {
        setBills(prev => prev.filter(b => b.id !== id));
        const activeTenant = tenants.find(t => t.propertyId === bill.propertyId && t.status === 'Active');
        if (activeTenant) {
            setTenants(prev => prev.map(t => 
                t.id === activeTenant.id ? { ...t, balance: t.balance - bill.totalAmount } : t
            ));
        }
    }
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const snoozeNotification = (id: string, untilDate: string) => {
    setNotifications(prev => prev.map(n => 
        n.id === id ? { ...n, snoozedUntil: untilDate } : n
    ));
  };

  const getTenantName = (id: string) => tenants.find((t) => t.id === id)?.fullName || 'Unknown';
  const getPropertyTitle = (id: string) => properties.find((p) => p.id === id)?.title || 'Unknown';

  return (
    <AppContext.Provider
      value={{
        user,
        properties,
        tenants,
        payments,
        bills,
        notifications,
        darkMode,
        updateUser,
        addProperty,
        updateProperty,
        deleteProperty,
        addTenant,
        updateTenant,
        addPayment,
        addBill,
        updateBill,
        deleteBill,
        getTenantName,
        getPropertyTitle,
        toggleDarkMode,
        markNotificationRead,
        snoozeNotification
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
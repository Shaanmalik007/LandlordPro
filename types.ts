export interface Property {
  id: string;
  title: string;
  address: string;
  monthlyRent: number;
  maintenance: number;
  securityDeposit: number;
  status: 'Occupied' | 'Vacant';
  notes?: string;
}

export interface Tenant {
  id: string;
  propertyId: string;
  fullName: string;
  email: string;
  phone: string;
  leaseStart: string;
  leaseEnd: string;
  status: 'Active' | 'Past';
  balance: number;
}

export type PaymentMethod = 'Cash' | 'UPI' | 'Bank Transfer' | 'Cheque';

export interface Payment {
  id: string;
  tenantId: string;
  propertyId: string;
  date: string;
  amount: number;
  type: 'Rent' | 'Security Deposit' | 'Maintenance' | 'Electricity' | 'Other';
  method: PaymentMethod;
  notes?: string;
}

export interface ElectricityBill {
  id: string;
  propertyId: string;
  billingDate: string;
  prevReading: number;
  currReading: number;
  ratePerUnit: number;
  unitsConsumed: number;
  totalAmount: number;
  isPaid: boolean;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  whatsappNotifications: boolean;
}

export interface Notification {
  id: string;
  tenantId?: string;
  propertyId?: string;
  title: string;
  message: string;
  date: string;
  type: 'Rent' | 'System';
  isRead: boolean;
  snoozedUntil?: string;
  amount?: number;
}

export interface AppState {
  properties: Property[];
  tenants: Tenant[];
  payments: Payment[];
  bills: ElectricityBill[];
}
import { Property, Tenant, Payment, ElectricityBill } from './types';

const currentYear = new Date().getFullYear();

export const MOCK_PROPERTIES: Property[] = [
  {
    id: 'p1',
    title: 'Sunnydale Apt 4B',
    address: '123 Sunshine Blvd, Sector 4',
    monthlyRent: 15000,
    maintenance: 1200,
    securityDeposit: 30000,
    status: 'Occupied',
    notes: 'South facing, new appliances'
  },
  {
    id: 'p2',
    title: 'Greenwood Villa',
    address: '45 Oak Lane, Green Park',
    monthlyRent: 22000,
    maintenance: 1500,
    securityDeposit: 44000,
    status: 'Vacant',
    notes: 'Garden view, needs paint job'
  },
  {
    id: 'p3',
    title: 'City Center Studio',
    address: '88 Market St, Downtown',
    monthlyRent: 12000,
    maintenance: 800,
    securityDeposit: 24000,
    status: 'Occupied',
  }
];

export const MOCK_TENANTS: Tenant[] = [
  {
    id: 't1',
    propertyId: 'p1',
    fullName: 'Rahul Sharma',
    email: 'rahul.s@example.com',
    phone: '+91 98765 43210',
    leaseStart: `${currentYear}-01-01`,
    leaseEnd: `${currentYear}-12-31`,
    status: 'Active',
    balance: 0
  },
  {
    id: 't2',
    propertyId: 'p3',
    fullName: 'Priya Verma',
    email: 'priya.v@example.com',
    phone: '+91 98989 89898',
    leaseStart: `${currentYear}-06-15`,
    leaseEnd: `${currentYear + 1}-06-14`,
    status: 'Active',
    balance: 12000
  }
];

export const MOCK_PAYMENTS: Payment[] = [
  {
    id: 'pay1',
    tenantId: 't1',
    propertyId: 'p1',
    date: `${currentYear}-10-05`,
    amount: 16200,
    type: 'Rent',
    method: 'UPI',
    notes: 'Rent + Maintenance'
  },
  {
    id: 'pay2',
    tenantId: 't1',
    propertyId: 'p1',
    date: `${currentYear}-09-05`,
    amount: 16200,
    type: 'Rent',
    method: 'UPI'
  },
  {
    id: 'pay3',
    tenantId: 't2',
    propertyId: 'p3',
    date: `${currentYear}-10-10`,
    amount: 5000,
    type: 'Rent',
    method: 'Cash',
    notes: 'Partial payment'
  },
  {
    id: 'pay4',
    tenantId: 't1',
    propertyId: 'p1',
    date: `${currentYear}-01-05`,
    amount: 16200,
    type: 'Rent',
    method: 'UPI'
  },
  {
    id: 'pay5',
    tenantId: 't1',
    propertyId: 'p1',
    date: `${currentYear}-02-05`,
    amount: 16200,
    type: 'Rent',
    method: 'UPI'
  },
  {
    id: 'pay6',
    tenantId: 't1',
    propertyId: 'p1',
    date: `${currentYear}-03-05`,
    amount: 16200,
    type: 'Rent',
    method: 'UPI'
  }
];

export const MOCK_BILLS: ElectricityBill[] = [
  {
    id: 'b1',
    propertyId: 'p1',
    billingDate: `${currentYear}-09-30`,
    prevReading: 12400,
    currReading: 12650,
    ratePerUnit: 8,
    unitsConsumed: 250,
    totalAmount: 2000,
    isPaid: true
  }
];
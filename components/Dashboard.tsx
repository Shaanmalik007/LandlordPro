import React, { useMemo } from 'react';
import { useApp } from '../context';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell
} from 'recharts';
import { Wallet, Users, Home, AlertCircle } from 'lucide-react';

const Dashboard: React.FC = () => {
  const { properties, tenants, payments, darkMode } = useApp();

  // Calculate totals
  const totalRentCollected = payments
    .filter(p => p.type === 'Rent')
    .reduce((sum, p) => sum + p.amount, 0);

  const totalOutstanding = tenants.reduce((sum, t) => sum + t.balance, 0);
  
  const occupiedProperties = properties.filter(p => p.status === 'Occupied').length;
  const occupancyRate = properties.length > 0 ? Math.round((occupiedProperties / properties.length) * 100) : 0;

  const activeTenants = tenants.filter(t => t.status === 'Active').length;

  // Dynamic Chart Data Generation
  const chartData = useMemo(() => {
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth(); // 0 = Jan, 11 = Dec

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    // Create array up to current month
    const data = months.slice(0, currentMonth + 1).map(m => ({ name: m, amount: 0 }));

    payments.forEach(p => {
        const pDate = new Date(p.date);
        // Filter for current year and Rent type payments
        if (pDate.getFullYear() === currentYear && p.type === 'Rent') {
            const mIndex = pDate.getMonth();
            // Only aggregate if within the displayed range
            if (mIndex <= currentMonth) {
                data[mIndex].amount += p.amount;
            }
        }
    });

    return data;
  }, [payments]);

  const recentPayments = payments.slice(0, 5);

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Rent Collected" 
          value={`₹${totalRentCollected.toLocaleString()}`} 
          icon={<Wallet className="text-emerald-500" />} 
          trend="+12% from last month"
          trendColor="text-emerald-600 dark:text-emerald-400"
        />
        <StatCard 
          title="Outstanding Due" 
          value={`₹${totalOutstanding.toLocaleString()}`} 
          icon={<AlertCircle className="text-rose-500" />} 
          trend={`${tenants.filter(t=>t.balance>0).length} Tenants overdue`}
          trendColor="text-rose-600 dark:text-rose-400"
        />
        <StatCard 
          title="Occupancy Rate" 
          value={`${occupancyRate}%`} 
          icon={<Home className="text-blue-500" />} 
          trend={`${properties.length - occupiedProperties} Vacant Units`}
          trendColor="text-blue-600 dark:text-blue-400"
        />
        <StatCard 
          title="Active Tenants" 
          value={activeTenants.toString()} 
          icon={<Users className="text-violet-500" />} 
          trend="Active Leases"
          trendColor="text-slate-500 dark:text-slate-400"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Section */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
          <h2 className="text-lg font-semibold mb-4 text-slate-800 dark:text-white">Revenue Overview</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid 
                    strokeDasharray="3 3" 
                    vertical={false} 
                    stroke={darkMode ? '#334155' : '#e2e8f0'} 
                />
                <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: darkMode ? '#94a3b8' : '#64748b'}} 
                    dy={10} 
                />
                <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: darkMode ? '#94a3b8' : '#64748b'}} 
                />
                <RechartsTooltip 
                  cursor={{fill: darkMode ? '#334155' : '#f1f5f9'}}
                  contentStyle={{
                      borderRadius: '8px', 
                      border: darkMode ? '1px solid #334155' : 'none', 
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                      backgroundColor: darkMode ? '#1e293b' : '#fff',
                      color: darkMode ? '#fff' : '#0f172a'
                  }}
                />
                <Bar dataKey="amount" fill="#6366f1" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === chartData.length - 1 ? '#4f46e5' : '#818cf8'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
          <h2 className="text-lg font-semibold mb-4 text-slate-800 dark:text-white">Recent Payments</h2>
          <div className="space-y-4">
            {recentPayments.map((p) => (
              <div key={p.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                    <Wallet size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      {p.type}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{p.date}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">+₹{p.amount.toLocaleString()}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{p.method}</p>
                </div>
              </div>
            ))}
            {recentPayments.length === 0 && (
              <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-4">No recent payments recorded.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: string; icon: React.ReactNode; trend: string; trendColor: string }> = ({ 
  title, value, icon, trend, trendColor 
}) => (
  <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{value}</h3>
      </div>
      <div className="p-2 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
        {icon}
      </div>
    </div>
    <div className="mt-4">
      <span className={`text-xs font-medium ${trendColor}`}>
        {trend}
      </span>
    </div>
  </div>
);

export default Dashboard;
import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context';
import { 
  LayoutDashboard, Home, Users, Wallet, Zap, Menu, X, Bell, LogOut, Settings, User, Clock, Check, ArrowRight
} from 'lucide-react';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const { user, notifications } = useApp();
  const navigate = useNavigate();

  // Filter out snoozed notifications for the bell indicator
  const activeNotifications = notifications.filter(n => {
    if (n.snoozedUntil) {
        return new Date(n.snoozedUntil) <= new Date();
    }
    return !n.isRead;
  });

  const handleNotificationClick = () => {
    setIsNotifOpen(false);
    navigate('/notifications');
  };

  const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/properties', icon: Home, label: 'Properties' },
    { to: '/tenants', icon: Users, label: 'Tenants' },
    { to: '/payments', icon: Wallet, label: 'Payments' },
    { to: '/electricity', icon: Zap, label: 'Electricity' },
    { to: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex transition-colors duration-200">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50 w-64 bg-slate-900 dark:bg-slate-950 text-white transform transition-transform duration-200 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="h-full flex flex-col">
          <div className="p-6 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded bg-indigo-500 flex items-center justify-center font-bold">L</div>
              <span className="text-lg font-bold">LandlordPro</span>
            </div>
            <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-slate-400">
              <X size={20} />
            </button>
          </div>

          <nav className="flex-1 p-4 space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setIsSidebarOpen(false)}
                className={({ isActive }) => `
                  flex items-center gap-3 px-4 py-3 rounded-lg transition-colors
                  ${isActive 
                    ? 'bg-indigo-600 text-white' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800 dark:hover:bg-slate-900'}
                `}
              >
                <item.icon size={20} />
                <span className="font-medium">{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="p-4 border-t border-slate-800">
            <button className="flex items-center gap-3 px-4 py-3 w-full text-slate-400 hover:text-white hover:bg-slate-800 dark:hover:bg-slate-900 rounded-lg transition-colors">
              <LogOut size={20} />
              <span className="font-medium">Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Header */}
        <header className="h-16 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between px-4 lg:px-8 shrink-0 transition-colors duration-200 z-30">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="lg:hidden p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg"
          >
            <Menu size={20} />
          </button>

          <div className="flex items-center gap-4 ml-auto">
            {/* Notification Bell */}
            <div className="relative">
                <button 
                    onClick={() => setIsNotifOpen(!isNotifOpen)}
                    className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 relative"
                >
                    <Bell size={20} />
                    {activeNotifications.length > 0 && (
                        <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border border-white dark:border-slate-800"></span>
                    )}
                </button>
                
                {isNotifOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-100 dark:border-slate-700 overflow-hidden z-50">
                        <div className="p-3 border-b border-slate-100 dark:border-slate-700 font-semibold text-slate-800 dark:text-white flex justify-between items-center">
                            <span>Notifications</span>
                            <button onClick={handleNotificationClick} className="text-xs text-indigo-600 hover:text-indigo-700 font-medium">View All</button>
                        </div>
                        <div className="max-h-80 overflow-y-auto">
                            {activeNotifications.length === 0 ? (
                                <p className="p-4 text-center text-sm text-slate-500">No new notifications</p>
                            ) : (
                                activeNotifications.slice(0, 3).map(n => (
                                    <div 
                                        key={n.id} 
                                        onClick={handleNotificationClick}
                                        className="p-3 border-b border-slate-50 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer"
                                    >
                                        <div className="flex justify-between items-start mb-1">
                                            <p className="text-sm font-medium text-slate-800 dark:text-white truncate pr-2">{n.title}</p>
                                            <span className="text-xs text-slate-400 whitespace-nowrap">{n.date}</span>
                                        </div>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{n.message}</p>
                                    </div>
                                ))
                            )}
                            {activeNotifications.length > 3 && (
                                <div onClick={handleNotificationClick} className="p-2 text-center text-xs text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-700 cursor-pointer border-t border-slate-100 dark:border-slate-700 flex items-center justify-center gap-1">
                                    See {activeNotifications.length - 3} more <ArrowRight size={10} />
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <div className="flex items-center gap-3 pl-4 border-l border-slate-200 dark:border-slate-700">
              <div className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-600 overflow-hidden bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
                 {user.avatar ? (
                     <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
                 ) : (
                     <User size={16} className="text-slate-400" />
                 )}
              </div>
              <div className="hidden sm:block text-sm">
                <p className="font-medium text-slate-900 dark:text-white">{user.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Owner</p>
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Page Content */}
        <div className="flex-1 overflow-auto p-4 lg:p-8">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Layout;
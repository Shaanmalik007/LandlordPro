import React, { useState } from 'react';
import { useApp } from '../context';
import { Notification } from '../types';
import { Bell, Clock, Check, Calendar, ArrowRight, X } from 'lucide-react';
import { RecordPaymentModal } from './Payments';

const NotificationsPage: React.FC = () => {
    const { notifications, tenants, addPayment, snoozeNotification, markNotificationRead } = useApp();
    const [selectedNotif, setSelectedNotif] = useState<Notification | null>(null);
    const [isSnoozeModalOpen, setIsSnoozeModalOpen] = useState(false);
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [snoozeDate, setSnoozeDate] = useState('');

    const activeNotifications = notifications.filter(n => !n.isRead && !n.snoozedUntil);
    const snoozedNotifications = notifications.filter(n => n.snoozedUntil && new Date(n.snoozedUntil) > new Date());
    
    // Combine but sort active first
    const displayList = [...activeNotifications, ...snoozedNotifications];

    const handlePayClick = (notif: Notification) => {
        setSelectedNotif(notif);
        setIsPaymentModalOpen(true);
    };

    const handleSnoozeClick = (notif: Notification) => {
        setSelectedNotif(notif);
        // Default to 3 days from now
        const d = new Date();
        d.setDate(d.getDate() + 3);
        setSnoozeDate(d.toISOString().split('T')[0]);
        setIsSnoozeModalOpen(true);
    };

    const confirmSnooze = () => {
        if (selectedNotif && snoozeDate) {
            snoozeNotification(selectedNotif.id, snoozeDate);
            setIsSnoozeModalOpen(false);
            setSelectedNotif(null);
        }
    };

    return (
        <div className="space-y-6 max-w-4xl mx-auto animate-fade-in">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <Bell className="text-indigo-600" /> Notifications
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">Manage reminders and alerts</p>
                </div>
            </div>

            <div className="space-y-4">
                {displayList.length === 0 ? (
                    <div className="bg-white dark:bg-slate-800 rounded-xl p-12 text-center border border-slate-200 dark:border-slate-700">
                        <div className="w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                            <Bell size={32} />
                        </div>
                        <h3 className="text-lg font-medium text-slate-900 dark:text-white">All Caught Up!</h3>
                        <p className="text-slate-500 dark:text-slate-400">You have no pending notifications.</p>
                    </div>
                ) : (
                    displayList.map(notif => {
                        const isSnoozed = notif.snoozedUntil && new Date(notif.snoozedUntil) > new Date();
                        return (
                            <div 
                                key={notif.id} 
                                className={`bg-white dark:bg-slate-800 p-5 rounded-xl shadow-sm border ${isSnoozed ? 'border-slate-200 dark:border-slate-700 opacity-70' : 'border-l-4 border-l-indigo-500 border-y-slate-200 border-r-slate-200 dark:border-y-slate-700 dark:border-r-slate-700'}`}
                            >
                                <div className="flex flex-col sm:flex-row justify-between gap-4">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <h3 className="font-bold text-slate-800 dark:text-white text-lg">{notif.title}</h3>
                                            {isSnoozed && (
                                                <span className="bg-amber-100 text-amber-800 text-xs px-2 py-0.5 rounded-full flex items-center gap-1">
                                                    <Clock size={10} /> Snoozed until {notif.snoozedUntil?.split('T')[0]}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-slate-600 dark:text-slate-300 mb-2">{notif.message}</p>
                                        <div className="flex items-center gap-4 text-xs text-slate-400">
                                            <span>Received: {notif.date}</span>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                                        {notif.type === 'Rent' && (
                                            <button 
                                                onClick={() => handlePayClick(notif)}
                                                className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm font-medium flex items-center gap-2 shadow-sm"
                                            >
                                                <Check size={16} /> Pay Now
                                            </button>
                                        )}
                                        
                                        <button 
                                            onClick={() => handleSnoozeClick(notif)}
                                            className="px-3 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 text-sm font-medium flex items-center gap-2"
                                        >
                                            <Clock size={16} /> Snooze
                                        </button>
                                        
                                        <button 
                                            onClick={() => markNotificationRead(notif.id)}
                                            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                                            title="Dismiss"
                                        >
                                            <X size={20} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Custom Snooze Modal */}
            {isSnoozeModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-sm overflow-hidden animate-fade-in p-6">
                        <div className="flex items-center gap-3 mb-4 text-slate-800 dark:text-white">
                            <Clock className="text-amber-500" />
                            <h3 className="text-lg font-bold">Snooze Notification</h3>
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 text-sm mb-4">
                            Choose a date to be reminded again. The notification will reappear on this date.
                        </p>
                        
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Remind me on</label>
                            <input 
                                type="date"
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                value={snoozeDate}
                                min={new Date().toISOString().split('T')[0]}
                                onChange={(e) => setSnoozeDate(e.target.value)}
                            />
                        </div>

                        <div className="flex gap-3">
                            <button 
                                onClick={() => setIsSnoozeModalOpen(false)} 
                                className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={confirmSnooze} 
                                className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                            >
                                Set Reminder
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Payment Modal */}
            {isPaymentModalOpen && selectedNotif && (
                <RecordPaymentModal 
                    tenants={tenants} 
                    initialData={{
                        tenantId: selectedNotif.tenantId,
                        amount: selectedNotif.amount,
                        type: 'Rent',
                        notes: 'Payment via Notification'
                    }}
                    onClose={() => setIsPaymentModalOpen(false)} 
                    onAdd={(p) => {
                        addPayment(p);
                        // Notification will be auto-removed by context effect
                    }} 
                />
            )}
        </div>
    );
};

export default NotificationsPage;
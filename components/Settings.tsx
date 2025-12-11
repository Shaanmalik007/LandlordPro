import React, { useState, useEffect } from 'react';
import { useApp } from '../context';
import { User, Moon, Sun, Save, Camera, AlertCircle, X, MessageSquare, Bell } from 'lucide-react';

const Settings: React.FC = () => {
    const { user, updateUser, darkMode, toggleDarkMode } = useApp();
    const [profile, setProfile] = useState(user);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    
    // Sync local state if user context changes externally
    useEffect(() => {
        setProfile(user);
    }, [user]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => {
                if (event.target?.result) {
                    setProfile({ ...profile, avatar: event.target.result as string });
                }
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const handleSaveClick = () => {
        setIsConfirmOpen(true);
    };

    const confirmSave = () => {
        updateUser(profile);
        setIsConfirmOpen(false);
    };

    const toggleWhatsappNotifications = () => {
        setProfile(prev => ({
            ...prev,
            whatsappNotifications: !prev.whatsappNotifications
        }));
    };

    return (
        <div className="space-y-6 max-w-4xl mx-auto animate-fade-in">
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Settings</h1>
            
            {/* Profile Section */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
                <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                    <User size={20} /> Profile Information
                </h2>
                
                <div className="flex flex-col md:flex-row gap-8">
                    {/* Avatar Upload */}
                    <div className="flex flex-col items-center gap-3">
                        <div className="relative group">
                            <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-indigo-100 dark:border-indigo-900 bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
                                {profile.avatar ? (
                                    <img src={profile.avatar} alt="Profile" className="w-full h-full object-cover" />
                                ) : (
                                    <User size={40} className="text-slate-400" />
                                )}
                            </div>
                            <label className="absolute bottom-0 right-0 p-2 bg-indigo-600 rounded-full text-white cursor-pointer hover:bg-indigo-700 transition-colors shadow-sm">
                                <Camera size={14} />
                                <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                            </label>
                        </div>
                        <span className="text-xs text-slate-500 dark:text-slate-400">Allowed *.jpeg, *.jpg, *.png</span>
                    </div>

                    {/* Form Fields */}
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                            <input 
                                type="text" 
                                value={profile.name}
                                onChange={e => setProfile({...profile, name: e.target.value})}
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
                            <input 
                                type="email" 
                                value={profile.email}
                                onChange={e => setProfile({...profile, email: e.target.value})}
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Phone Number</label>
                            <input 
                                type="tel" 
                                value={profile.phone}
                                onChange={e => setProfile({...profile, phone: e.target.value})}
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>
                    </div>
                </div>

                <div className="mt-8 flex justify-end pt-4 border-t border-slate-100 dark:border-slate-700">
                    <button 
                        onClick={handleSaveClick}
                        className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm font-medium"
                    >
                        <Save size={18} /> Save Changes
                    </button>
                </div>
            </div>

            {/* Notification Settings */}
             <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
                <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                    <Bell size={20} /> Automation & Notifications
                </h2>
                <div className="flex items-center justify-between">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <MessageSquare size={18} className="text-emerald-500" />
                            <p className="font-medium text-slate-900 dark:text-white">WhatsApp Notifications</p>
                        </div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Automatically send payment reminders and receipts to tenants via WhatsApp.
                        </p>
                    </div>
                    <button 
                        onClick={toggleWhatsappNotifications}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${profile.whatsappNotifications ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-600'}`}
                    >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${profile.whatsappNotifications ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                </div>
            </div>

            {/* Appearance Section */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
                 <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                    {darkMode ? <Moon size={20} /> : <Sun size={20} />} Appearance
                </h2>
                <div className="flex items-center justify-between">
                    <div>
                        <p className="font-medium text-slate-900 dark:text-white">Dark Mode</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Switch between light and dark themes</p>
                    </div>
                    <button 
                        onClick={toggleDarkMode}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${darkMode ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-600'}`}
                    >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${darkMode ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                </div>
            </div>

            {/* Confirmation Modal */}
            {isConfirmOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-sm overflow-hidden animate-fade-in p-6">
                        <div className="flex justify-center mb-4">
                            <div className="w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                                <AlertCircle size={24} />
                            </div>
                        </div>
                        <h3 className="text-lg font-bold text-center text-slate-900 dark:text-white mb-2">Save Changes?</h3>
                        <p className="text-center text-slate-500 dark:text-slate-400 text-sm mb-6">
                            Are you sure you want to update your profile details and preferences? This will reflect across the application immediately.
                        </p>
                        <div className="flex gap-3">
                            <button 
                                onClick={() => setIsConfirmOpen(false)} 
                                className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={confirmSave} 
                                className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                            >
                                Confirm
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Settings;
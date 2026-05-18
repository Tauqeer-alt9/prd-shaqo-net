'use client';

import { useAuth } from '@/context/AuthContext';
import { Bell, Search } from 'lucide-react';

export default function Navbar() {
    const { user } = useAuth();

    if (!user) return null;

    return (
        <header className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-8 z-10">
            {/* Search Bar / Welcome Title */}
            <div className="flex items-center gap-4">
                <div className="text-sm font-bold text-slate-100 hidden sm:block">
                    Welcome back, <span className="text-teal-400 font-extrabold">{user.name || 'User'}</span>
                </div>
            </div>

            {/* Topbar Actions */}
            <div className="flex items-center gap-4">
                {/* Role Badge Indicator */}
                <span className="px-2.5 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 text-[10px] font-extrabold uppercase tracking-widest">
                    {user.role}
                </span>

                {/* Notifications Trigger */}
                <button className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700/50 hover:border-slate-600 transition-all relative">
                    <Bell className="w-4 h-4" />
                    <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-teal-400 animate-ping"></span>
                </button>

                {/* User Avatar */}
                <div className="flex items-center gap-3 border-l border-slate-800 pl-4">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center font-bold text-white text-xs shadow-lg shadow-teal-500/10">
                        {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                    </div>
                </div>
            </div>
        </header>
    );
}

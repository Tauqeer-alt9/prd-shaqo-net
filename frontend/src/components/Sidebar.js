'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { 
    LayoutDashboard, 
    Users, 
    Briefcase, 
    Settings, 
    FileText, 
    Rss, 
    Building2, 
    User, 
    History,
    LogOut
} from 'lucide-react';

export default function Sidebar() {
    const { user, logout } = useAuth();
    const pathname = usePathname();

    if (!user) return null;

    const roleId = parseInt(user.role_id, 10);

    // Define menu items based on role ID
    const getMenuItems = () => {
        switch (roleId) {
            case 1: // Super Admin
                return [
                    { name: 'Dashboard Overview', href: '/dashboard/super-admin', icon: LayoutDashboard },
                    { name: 'Manage Users', href: '/dashboard/super-admin/users', icon: Users },
                    { name: 'Manage Jobs', href: '/dashboard/super-admin/jobs', icon: Briefcase },
                    { name: 'Website Settings', href: '/dashboard/super-admin/settings', icon: Settings },
                ];
            case 2: // Staff
                return [
                    { name: 'Staff Dashboard', href: '/dashboard/staff', icon: LayoutDashboard },
                    { name: 'Manage Jobs', href: '/dashboard/staff/jobs', icon: Briefcase },
                    { name: 'Manage Blogs', href: '/dashboard/staff/blogs', icon: Rss },
                ];
            case 3: // Employer
                return [
                    { name: 'Employer Overview', href: '/dashboard/employer', icon: LayoutDashboard },
                    { name: 'Post Vacancy', href: '/dashboard/employer/post-job', icon: Briefcase },
                    { name: 'View Applicants', href: '/dashboard/employer/applicants', icon: Users },
                    { name: 'Company Profile', href: '/dashboard/employer/profile', icon: Building2 },
                ];
            case 4: // Candidate
                default:
                return [
                    { name: 'Candidate Overview', href: '/dashboard/candidate', icon: LayoutDashboard },
                    { name: 'My Profile', href: '/dashboard/candidate/profile', icon: User },
                    { name: 'Application History', href: '/dashboard/candidate/applications', icon: History },
                ];
        }
    };

    const menuItems = getMenuItems();

    return (
        <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-full z-20">
            {/* Sidebar Branding Header */}
            <div className="h-16 flex items-center px-6 border-b border-slate-800 gap-2">
                <div className="w-6 h-6 rounded bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center font-bold text-white text-xs">
                    S
                </div>
                <span className="font-black text-sm tracking-wider text-white">
                    SHAQO<span className="text-teal-400 font-medium">.NET</span>
                </span>
            </div>

            {/* Navigation links */}
            <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-2 mb-3">
                    Navigation Menu
                </div>
                {menuItems.map((item) => {
                    const isActive = pathname === item.href;
                    const IconComponent = item.icon;

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                                isActive
                                    ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20 shadow-md shadow-teal-500/5'
                                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent'
                            }`}
                        >
                            <IconComponent className={`w-4 h-4 ${isActive ? 'text-teal-400' : 'text-slate-500'}`} />
                            {item.name}
                        </Link>
                    );
                })}
            </nav>

            {/* Footer / User Profile Summary & Logout */}
            <div className="p-4 border-t border-slate-800 bg-slate-950/40">
                <div className="flex items-center justify-between gap-2 mb-3 px-2">
                    <div className="overflow-hidden">
                        <div className="text-xs font-bold text-slate-200 truncate">{user.name || 'Portal User'}</div>
                        <div className="text-[10px] text-teal-400 font-medium">{user.role}</div>
                    </div>
                </div>
                <button
                    onClick={logout}
                    className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-slate-800 hover:border-red-500/30 hover:bg-red-500/5 text-slate-400 hover:text-red-400 text-xs font-semibold transition-all cursor-pointer"
                >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                </button>
            </div>
        </aside>
    );
}

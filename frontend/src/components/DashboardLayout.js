'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { ShieldAlert } from 'lucide-react';

export default function DashboardLayout({ children, allowedRoleIds }) {
    const { user, loading } = useAuth();
    const router = useRouter();
    const [authorized, setAuthorized] = useState(false);

    useEffect(() => {
        if (!loading) {
            if (!user) {
                // Not authenticated
                router.push('/login');
            } else {
                const userRoleId = parseInt(user.role_id, 10);
                if (allowedRoleIds && !allowedRoleIds.includes(userRoleId)) {
                    // Not authorized for this specific dashboard
                    setAuthorized(false);
                } else {
                    setAuthorized(true);
                }
            }
        }
    }, [user, loading, router, allowedRoleIds]);

    if (loading) {
        return (
            <div className="flex h-screen w-screen items-center justify-center bg-[#0B0F19]">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider animate-pulse">
                        Securing Session...
                    </p>
                </div>
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="flex h-screen w-screen bg-[#0B0F19] text-white overflow-hidden font-sans">
            {/* Sidebar Component */}
            <Sidebar />

            <div className="flex-1 flex flex-col h-full overflow-hidden">
                {/* Navbar Component */}
                <Navbar />

                {/* Content Panel */}
                <main className="flex-1 p-8 overflow-y-auto relative">
                    {/* Ambient Background Glows inside main content area */}
                    <div className="absolute top-[10%] right-[10%] w-[30rem] h-[30rem] rounded-full bg-[#0D9488]/5 blur-[100px] pointer-events-none"></div>

                    {authorized ? (
                        children
                    ) : (
                        // Premium Access Denied Page Panel
                        <div className="flex flex-col items-center justify-center min-h-[70vh] text-center z-10 relative">
                            <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 mb-6 animate-bounce">
                                <ShieldAlert className="w-8 h-8" />
                            </div>
                            <h1 className="text-2xl font-black text-white mb-2">Access Denied</h1>
                            <p className="text-slate-400 text-sm max-w-md leading-relaxed mb-6">
                                Your account role (<span className="text-teal-400 font-extrabold">{user.role}</span>) does not possess authorization permissions to view this system console.
                            </p>
                            <button
                                onClick={() => {
                                    const rId = parseInt(user.role_id, 10);
                                    if (rId === 1) router.push('/dashboard/super-admin');
                                    else if (rId === 2) router.push('/dashboard/staff');
                                    else if (rId === 3) router.push('/dashboard/employer');
                                    else router.push('/dashboard/candidate');
                                }}
                                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-all border border-slate-700 hover:border-slate-600"
                            >
                                Return to My Dashboard
                            </button>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}

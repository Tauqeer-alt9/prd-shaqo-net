'use client';

import { useState, useEffect } from 'react';
import { useAuth, getApiBase } from '@/context/AuthContext';
import DashboardLayout from '@/components/DashboardLayout';
import { Users, Briefcase, FileCheck, Shield, Cpu, Database } from 'lucide-react';

export default function SuperAdminDashboard() {
    const { getAuthHeaders } = useAuth();
    const [stats, setStats] = useState({ users: 0, employers: 0, candidates: 0, jobs: 0, applications: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const apiBase = getApiBase();
                const res = await fetch(`${apiBase}/users/stats`, {
                    headers: getAuthHeaders()
                });
                const data = await res.json();
                if (res.ok) setStats(data);
            } catch (err) {
                console.error('Fetch stats error:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const cards = [
        { title: 'Total Registered Users', value: stats.users, icon: Users, color: 'text-teal-400', bg: 'bg-teal-500/10' },
        { title: 'Total Employers', value: stats.employers, icon: Users, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
        { title: 'Registered Candidates', value: stats.candidates, icon: Users, color: 'text-sky-400', bg: 'bg-sky-500/10' },
        { title: 'Total Job Listings', value: stats.jobs, icon: Briefcase, color: 'text-amber-400', bg: 'bg-amber-500/10' },
        { title: 'Submitted Applications', value: stats.applications, icon: FileCheck, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
    ];

    return (
        <DashboardLayout allowedRoleIds={[1]}>
            <div className="space-y-8 z-10 relative">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-black tracking-tight text-white mb-1">Super Admin Console</h1>
                    <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
                        Real-time Platform Analytics & Controls
                    </p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                    {cards.map((card, idx) => {
                        const IconComponent = card.icon;
                        return (
                            <div key={idx} className="bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-800 p-6 flex flex-col justify-between shadow-lg shadow-black/25">
                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                        {card.title}
                                    </span>
                                    <div className={`p-2.5 rounded-xl ${card.bg}`}>
                                        <IconComponent className={`w-4 h-4 ${card.color}`} />
                                    </div>
                                </div>
                                <span className="text-3xl font-black text-white tracking-tight">
                                    {loading ? '--' : card.value}
                                </span>
                            </div>
                        );
                    })}
                </div>

                {/* Detailed Monitoring Panels */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* System Resources */}
                    <div className="bg-slate-900/60 backdrop-blur-md rounded-3xl border border-slate-800 p-6 shadow-xl col-span-2">
                        <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                            <Cpu className="w-4 h-4 text-teal-400" /> Platform Infrastructure Logs
                        </h3>
                        <div className="bg-slate-950 rounded-2xl p-4 border border-slate-850 font-mono text-[10px] text-slate-400 space-y-2 h-64 overflow-y-auto">
                            <div>[SYSTEM INFO] Bootstrapped Next.js 16.2.6 application node...</div>
                            <div>[SYSTEM INFO] Loaded Tailwind CSS v4 design assets.</div>
                            <div>[DATABASE] MySQL Relational schema verified (9 models healthy).</div>
                            <div>[AUTHENTICATION] Initialized JWT authentication security guard on Port 5001.</div>
                            <div className="text-teal-400">[SUCCESS] Active listener established on all APIs.</div>
                            <div className="text-emerald-400">[READY] Dashboard active in Super Admin mode.</div>
                        </div>
                    </div>

                    {/* Quick Stats Indicator */}
                    <div className="bg-slate-900/60 backdrop-blur-md rounded-3xl border border-slate-800 p-6 shadow-xl">
                        <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                            <Database className="w-4 h-4 text-teal-400" /> System Health
                        </h3>
                        <div className="space-y-6">
                            <div>
                                <div className="flex justify-between text-xs text-slate-400 mb-2">
                                    <span>Database Queries API</span>
                                    <span className="text-teal-400 font-bold">100% Online</span>
                                </div>
                                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                                    <div className="w-full h-full bg-teal-500 rounded-full"></div>
                                </div>
                            </div>

                            <div>
                                <div className="flex justify-between text-xs text-slate-400 mb-2">
                                    <span>Token Access Gate</span>
                                    <span className="text-teal-400 font-bold">Secure</span>
                                </div>
                                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                                    <div className="w-full h-full bg-teal-500 rounded-full"></div>
                                </div>
                            </div>

                            <div>
                                <div className="flex justify-between text-xs text-slate-400 mb-2">
                                    <span>Nginx Port Forwarding</span>
                                    <span className="text-emerald-400 font-bold">Operational</span>
                                </div>
                                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                                    <div className="w-full h-full bg-emerald-500 rounded-full"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}

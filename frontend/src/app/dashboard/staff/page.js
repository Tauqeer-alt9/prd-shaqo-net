'use client';

import { useState, useEffect } from 'react';
import { useAuth, getApiBase } from '@/context/AuthContext';
import DashboardLayout from '@/components/DashboardLayout';
import { Briefcase, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

export default function StaffDashboard() {
    const { getAuthHeaders } = useAuth();
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchJobs = async () => {
        setLoading(true);
        try {
            const apiBase = getApiBase();
            const res = await fetch(`${apiBase}/jobs`, {
                headers: getAuthHeaders()
            });
            const data = await res.json();
            if (res.ok) setJobs(data);
        } catch (err) {
            console.error('Error fetching jobs:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    const handleModerate = async (jobId, status) => {
        try {
            const apiBase = getApiBase();
            const res = await fetch(`${apiBase}/jobs/${jobId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    ...getAuthHeaders()
                },
                body: JSON.stringify({ status })
            });

            if (res.ok) fetchJobs();
        } catch (err) {
            console.error('Error moderating job:', err);
        }
    };

    return (
        <DashboardLayout allowedRoleIds={[2]}>
            <div className="space-y-6 relative z-10">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-black tracking-tight text-white mb-1">Staff Operations Dashboard</h1>
                    <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
                        Moderate Vacancies, Job Applications, and Categories
                    </p>
                </div>

                {/* Moderate Jobs Panel */}
                <div className="bg-slate-900/60 backdrop-blur-md rounded-3xl border border-slate-800 shadow-xl overflow-hidden">
                    <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                        <h3 className="text-sm font-bold text-white flex items-center gap-2">
                            <Briefcase className="w-4 h-4 text-teal-400" /> Pending & Approved Vacancies
                        </h3>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-slate-800 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                                    <th className="px-6 py-4">Title</th>
                                    <th className="px-6 py-4">Company</th>
                                    <th className="px-6 py-4">Location</th>
                                    <th className="px-6 py-4">Salary</th>
                                    <th className="px-6 py-4">Type</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4 text-right">Moderation Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/50 text-xs">
                                {loading ? (
                                    <tr>
                                        <td colSpan="7" className="text-center py-12 text-slate-500">
                                            <div className="w-6 h-6 border-2 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                                            Loading vacancies...
                                        </td>
                                    </tr>
                                ) : jobs.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="text-center py-12 text-slate-500">
                                            No vacancy listings available.
                                        </td>
                                    </tr>
                                ) : (
                                    jobs.map((item) => (
                                        <tr key={item.id} className="hover:bg-slate-800/10 transition-colors">
                                            <td className="px-6 py-4 font-bold text-slate-200">{item.title}</td>
                                            <td className="px-6 py-4 text-slate-400">{item.company_name}</td>
                                            <td className="px-6 py-4 text-slate-400">{item.location}</td>
                                            <td className="px-6 py-4 text-teal-400 font-semibold">{item.salary || 'Undisclosed'}</td>
                                            <td className="px-6 py-4 text-slate-500">{item.type}</td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider border ${
                                                    item.status === 'approved'
                                                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                                                        : item.status === 'rejected'
                                                        ? 'bg-red-500/10 border-red-500/20 text-red-400'
                                                        : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                                                }`}>
                                                    {item.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right space-x-2">
                                                {item.status !== 'approved' && (
                                                    <button
                                                        onClick={() => handleModerate(item.id, 'approved')}
                                                        className="px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 transition-all text-[10px] font-bold cursor-pointer"
                                                    >
                                                        Approve
                                                    </button>
                                                )}
                                                {item.status !== 'rejected' && (
                                                    <button
                                                        onClick={() => handleModerate(item.id, 'rejected')}
                                                        className="px-2.5 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-all text-[10px] font-bold cursor-pointer"
                                                    >
                                                        Reject
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}

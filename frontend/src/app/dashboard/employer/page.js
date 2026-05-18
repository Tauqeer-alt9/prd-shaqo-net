'use client';

import { useState, useEffect } from 'react';
import { useAuth, getApiBase } from '@/context/AuthContext';
import DashboardLayout from '@/components/DashboardLayout';
import { Briefcase, Users, PlusCircle, CheckCircle, FileDown } from 'lucide-react';

export default function EmployerDashboard() {
    const { getAuthHeaders } = useAuth();
    const [applicants, setApplicants] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Form fields for new job
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [companyName, setCompanyName] = useState('');
    const [location, setLocation] = useState('');
    const [salary, setSalary] = useState('');
    const [type, setType] = useState('Full-time');
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [saving, setSaving] = useState(false);

    const fetchApplicants = async () => {
        setLoading(true);
        try {
            const apiBase = getApiBase();
            const res = await fetch(`${apiBase}/jobs/admin/applicants`, {
                headers: getAuthHeaders()
            });
            const data = await res.json();
            if (res.ok) setApplicants(data);
        } catch (err) {
            console.error('Error fetching applicants:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApplicants();
    }, []);

    const handleCreateJob = async (e) => {
        e.preventDefault();
        setSuccessMessage('');
        setErrorMessage('');
        setSaving(true);

        try {
            const apiBase = getApiBase();
            const res = await fetch(`${apiBase}/jobs`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...getAuthHeaders()
                },
                body: JSON.stringify({
                    title,
                    description,
                    company_name: companyName,
                    location,
                    salary,
                    type
                })
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Failed to submit job.');

            setSuccessMessage(`Job posted successfully! Mode: ${data.status.toUpperCase()}`);
            setTitle('');
            setDescription('');
            setCompanyName('');
            setLocation('');
            setSalary('');
            setType('Full-time');
        } catch (err) {
            setErrorMessage(err.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <DashboardLayout allowedRoleIds={[3]}>
            <div className="space-y-8 relative z-10">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-black tracking-tight text-white mb-1">Employer Control Center</h1>
                    <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
                        Post Active Vacancies & Manage Talent Matching Applications
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Post a Job Form */}
                    <div className="bg-slate-900/60 backdrop-blur-md rounded-3xl border border-slate-800 p-6 shadow-xl lg:col-span-1 h-fit">
                        <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                            <PlusCircle className="w-4 h-4 text-teal-400" /> Post New Job
                        </h3>

                        {successMessage && (
                            <div className="mb-4 p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 text-xs">
                                {successMessage}
                            </div>
                        )}

                        {errorMessage && (
                            <div className="mb-4 p-4 rounded-xl bg-red-950/40 border border-red-500/30 text-red-400 text-xs">
                                {errorMessage}
                            </div>
                        )}

                        <form onSubmit={handleCreateJob} className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">
                                    Job Title
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="Senior Full Stack Engineer"
                                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-teal-500 text-white placeholder-slate-600 outline-none text-xs"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">
                                    Company Name
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={companyName}
                                    onChange={(e) => setCompanyName(e.target.value)}
                                    placeholder="Acme Tech Corp"
                                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-teal-500 text-white placeholder-slate-600 outline-none text-xs"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">
                                        Location
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={location}
                                        onChange={(e) => setLocation(e.target.value)}
                                        placeholder="Mogadishu"
                                        className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-teal-500 text-white placeholder-slate-600 outline-none text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">
                                        Salary Range
                                    </label>
                                    <input
                                        type="text"
                                        value={salary}
                                        onChange={(e) => setSalary(e.target.value)}
                                        placeholder="$1000 - $1200"
                                        className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-teal-500 text-white placeholder-slate-600 outline-none text-xs"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">
                                    Job Type
                                </label>
                                <select
                                    value={type}
                                    onChange={(e) => setType(e.target.value)}
                                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-teal-500 text-white outline-none text-xs"
                                >
                                    <option value="Full-time">Full-time</option>
                                    <option value="Part-time">Part-time</option>
                                    <option value="Contract">Contract</option>
                                    <option value="Remote">Remote</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">
                                    Description
                                </label>
                                <textarea
                                    required
                                    rows="4"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Write a clear summary of responsibilities, requirements, and tech stack..."
                                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-teal-500 text-white placeholder-slate-600 outline-none text-xs resize-none"
                                ></textarea>
                            </div>

                            <button
                                type="submit"
                                disabled={saving}
                                className="w-full py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-white font-semibold text-xs transition-all shadow-lg shadow-teal-500/20 active:scale-[0.98] cursor-pointer"
                            >
                                {saving ? 'Saving...' : 'Post Vacancy'}
                            </button>
                        </form>
                    </div>

                    {/* View Applicants List */}
                    <div className="bg-slate-900/60 backdrop-blur-md rounded-3xl border border-slate-800 p-6 shadow-xl lg:col-span-2">
                        <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                            <Users className="w-4 h-4 text-teal-400" /> Incoming Applications
                        </h3>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-slate-800 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                                        <th className="py-4 pr-4">Candidate</th>
                                        <th className="py-4 pr-4">Applied Job</th>
                                        <th className="py-4 pr-4">Email</th>
                                        <th className="py-4 pr-4">Applied Date</th>
                                        <th className="py-4 text-right">CV Document</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/50 text-xs">
                                    {loading ? (
                                        <tr>
                                            <td colSpan="5" className="text-center py-12 text-slate-500">
                                                <div className="w-5 h-5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                                                Loading applicants...
                                            </td>
                                        </tr>
                                    ) : applicants.length === 0 ? (
                                        <tr>
                                            <td colSpan="5" className="text-center py-12 text-slate-500">
                                                No applicant cv submissions found yet.
                                            </td>
                                        </tr>
                                    ) : (
                                        applicants.map((item) => (
                                            <tr key={item.id} className="hover:bg-slate-800/5 transition-colors">
                                                <td className="py-4 pr-4 font-bold text-slate-200">{item.candidate_name}</td>
                                                <td className="py-4 pr-4 font-semibold text-slate-400">{item.job_title}</td>
                                                <td className="py-4 pr-4 text-slate-500 font-mono">{item.candidate_email}</td>
                                                <td className="py-4 pr-4 text-slate-500">{new Date(item.applied_at).toLocaleDateString()}</td>
                                                <td className="py-4 text-right">
                                                    <a
                                                        href={item.cv_url || '#'}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-[10px] font-semibold transition-all"
                                                    >
                                                        <FileDown className="w-3.5 h-3.5 text-teal-400" />
                                                        Download CV
                                                    </a>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}

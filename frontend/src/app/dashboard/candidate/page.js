'use client';

import { useState, useEffect } from 'react';
import { useAuth, getApiBase } from '@/context/AuthContext';
import DashboardLayout from '@/components/DashboardLayout';
import { Briefcase, Send, CheckCircle, FileText, X } from 'lucide-react';

export default function CandidateDashboard() {
    const { getAuthHeaders } = useAuth();
    const [jobs, setJobs] = useState([]);
    const [myApplications, setMyApplications] = useState([]);
    const [loadingJobs, setLoadingJobs] = useState(true);
    const [loadingApps, setLoadingApps] = useState(true);
    
    // Modal state
    const [selectedJob, setSelectedJob] = useState(null);
    const [cvUrl, setCvUrl] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const fetchJobs = async () => {
        setLoadingJobs(true);
        try {
            const apiBase = getApiBase();
            const res = await fetch(`${apiBase}/jobs`);
            const data = await res.json();
            if (res.ok) setJobs(data);
        } catch (err) {
            console.error('Error fetching jobs:', err);
        } finally {
            setLoadingJobs(false);
        }
    };

    const fetchMyApplications = async () => {
        setLoadingApps(true);
        try {
            const apiBase = getApiBase();
            const res = await fetch(`${apiBase}/jobs/my/applications`, {
                headers: getAuthHeaders()
            });
            const data = await res.json();
            if (res.ok) setMyApplications(data);
        } catch (err) {
            console.error('Error fetching my applications:', err);
        } finally {
            setLoadingApps(false);
        }
    };

    useEffect(() => {
        fetchJobs();
        fetchMyApplications();
    }, []);

    const handleApply = async (e) => {
        e.preventDefault();
        setSuccessMessage('');
        setErrorMessage('');
        setSubmitting(true);

        try {
            const apiBase = getApiBase();
            const res = await fetch(`${apiBase}/jobs/${selectedJob.id}/apply`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...getAuthHeaders()
                },
                body: JSON.stringify({ cv_url: cvUrl })
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Failed to submit application.');

            setSuccessMessage('Application submitted successfully!');
            setCvUrl('');
            setTimeout(() => {
                setSelectedJob(null);
                setSuccessMessage('');
            }, 1500);

            // Refresh applications list
            fetchMyApplications();
        } catch (err) {
            setErrorMessage(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <DashboardLayout allowedRoleIds={[4]}>
            <div className="space-y-8 relative z-10">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-black tracking-tight text-white mb-1">Candidate Dashboard</h1>
                    <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
                        Explore Open Opportunities & Manage Application Sprints
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Vacancies Explorer */}
                    <div className="bg-slate-900/60 backdrop-blur-md rounded-3xl border border-slate-800 p-6 shadow-xl h-fit">
                        <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                            <Briefcase className="w-4 h-4 text-teal-400" /> Explore Opportunities
                        </h3>

                        <div className="space-y-4">
                            {loadingJobs ? (
                                <div className="text-center py-8 text-slate-500">
                                    <div className="w-5 h-5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                                    Scanning job list...
                                </div>
                            ) : jobs.length === 0 ? (
                                <div className="text-center py-8 text-slate-500">
                                    No active vacancies found. Check back later.
                                </div>
                            ) : (
                                jobs.map((job) => (
                                    <div key={job.id} className="p-5 rounded-2xl bg-slate-950/60 border border-slate-850 hover:border-slate-750 transition-all flex flex-col justify-between sm:flex-row sm:items-center gap-4">
                                        <div>
                                            <h4 className="text-sm font-bold text-white mb-1">{job.title}</h4>
                                            <p className="text-[11px] text-slate-400 font-semibold mb-2">{job.company_name} • {job.location}</p>
                                            <div className="flex gap-2">
                                                <span className="px-2 py-0.5 rounded-full bg-slate-900 text-slate-400 text-[9px] font-semibold">
                                                    {job.type}
                                                </span>
                                                <span className="px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-400 text-[9px] font-bold">
                                                    {job.salary || 'Undisclosed'}
                                                </span>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => setSelectedJob(job)}
                                            className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-white font-semibold text-xs tracking-wide transition-all shadow-md shadow-teal-500/10 active:scale-[0.98] w-fit cursor-pointer"
                                        >
                                            Apply Now
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Applications History */}
                    <div className="bg-slate-900/60 backdrop-blur-md rounded-3xl border border-slate-800 p-6 shadow-xl">
                        <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                            <FileText className="w-4 h-4 text-teal-400" /> Application History
                        </h3>

                        <div className="space-y-4">
                            {loadingApps ? (
                                <div className="text-center py-8 text-slate-500">
                                    <div className="w-5 h-5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                                    Retrieving your submissions...
                                </div>
                            ) : myApplications.length === 0 ? (
                                <div className="text-center py-8 text-slate-500">
                                    You have not submitted any job applications yet.
                                </div>
                            ) : (
                                myApplications.map((app) => (
                                    <div key={app.id} className="p-4 rounded-2xl bg-slate-950/40 border border-slate-850 flex items-center justify-between">
                                        <div>
                                            <h4 className="text-xs font-bold text-slate-200 mb-1">{app.job_title}</h4>
                                            <p className="text-[10px] text-slate-500">{app.company_name} • Applied on {new Date(app.applied_at).toLocaleDateString()}</p>
                                        </div>
                                        <span className="px-2.5 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 text-[9px] font-extrabold uppercase tracking-wider">
                                            {app.status}
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Apply Modal */}
                {selectedJob && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-fade-in">
                        <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden relative">
                            {/* Header */}
                            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-800 bg-slate-950/40">
                                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Apply for Position</h3>
                                <button
                                    onClick={() => setSelectedJob(null)}
                                    className="p-1 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-all cursor-pointer"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Body */}
                            <form onSubmit={handleApply} className="p-6 space-y-4">
                                <div>
                                    <h4 className="text-sm font-bold text-white mb-1">{selectedJob.title}</h4>
                                    <p className="text-xs text-slate-400">{selectedJob.company_name} • {selectedJob.location}</p>
                                </div>

                                {successMessage && (
                                    <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 text-xs">
                                        {successMessage}
                                    </div>
                                )}

                                {errorMessage && (
                                    <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-500/30 text-red-400 text-xs">
                                        {errorMessage}
                                    </div>
                                )}

                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                                        Resume/CV URL
                                    </label>
                                    <input
                                        type="url"
                                        required
                                        value={cvUrl}
                                        onChange={(e) => setCvUrl(e.target.value)}
                                        placeholder="https://myportfolio.com/cv.pdf"
                                        className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-teal-500 text-white placeholder-slate-600 outline-none text-xs"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-white font-semibold text-xs transition-all shadow-lg shadow-teal-500/20 active:scale-[0.98] mt-2 cursor-pointer"
                                >
                                    {submitting ? 'Submitting Application...' : 'Send Application'}
                                </button>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}

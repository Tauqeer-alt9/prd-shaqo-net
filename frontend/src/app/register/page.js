'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

export default function RegisterPage() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [roleId, setRoleId] = useState(4); // Default candidate
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const res = await register(name, email, password, roleId);
        setLoading(false);

        if (!res.success) {
            setError(res.error || 'Registration failed. Try again.');
        }
    };

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B0F19] px-6 py-12 relative overflow-hidden">
            {/* Ambient Background Glows */}
            <div className="absolute top-[-10%] right-[-10%] w-[40rem] h-[40rem] rounded-full bg-[#0D9488]/10 blur-[120px] pointer-events-none"></div>
            <div className="absolute bottom-[-10%] left-[-10%] w-[40rem] h-[40rem] rounded-full bg-teal-500/5 blur-[120px] pointer-events-none"></div>

            <div className="w-full max-w-md z-10">
                {/* Logo / Header */}
                <div className="flex flex-col items-center mb-8">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center font-bold text-white shadow-lg shadow-teal-500/25">
                            S
                        </div>
                        <span className="text-2xl font-black tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-300">
                            SHAQO<span className="text-teal-400 font-medium">.NET</span>
                        </span>
                    </div>
                    <p className="text-slate-400 text-sm">Create Careers & Talent Account</p>
                </div>

                {/* Card */}
                <div className="bg-slate-900/60 backdrop-blur-md rounded-3xl border border-slate-800 p-8 shadow-2xl">
                    <h2 className="text-xl font-bold text-white mb-6">Register Account</h2>

                    {error && (
                        <div className="mb-4 p-4 rounded-xl bg-red-950/40 border border-red-500/30 text-red-400 text-xs">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                                Full Name
                            </label>
                            <input
                                type="text"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Mustafe Omar"
                                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 text-white placeholder-slate-600 outline-none text-sm transition-all"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                                Email Address
                            </label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="name@domain.com"
                                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 text-white placeholder-slate-600 outline-none text-sm transition-all"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                                Password
                            </label>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••••••"
                                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 text-white placeholder-slate-600 outline-none text-sm transition-all"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                                Register As
                            </label>
                            <div className="grid grid-cols-3 gap-2">
                                <button
                                    type="button"
                                    onClick={() => setRoleId(4)}
                                    className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                                        roleId === 4
                                            ? 'bg-teal-500/20 border-teal-500 text-teal-400'
                                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                                    }`}
                                >
                                    Candidate
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setRoleId(3)}
                                    className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                                        roleId === 3
                                            ? 'bg-teal-500/20 border-teal-500 text-teal-400'
                                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                                    }`}
                                >
                                    Employer
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setRoleId(2)}
                                    className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                                        roleId === 2
                                            ? 'bg-teal-500/20 border-teal-500 text-teal-400'
                                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                                    }`}
                                >
                                    Staff
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-white font-semibold text-sm transition-all shadow-lg shadow-teal-500/20 active:scale-[0.98] mt-2"
                        >
                            {loading ? 'Processing...' : 'Create Account'}
                        </button>
                    </form>

                    <div className="mt-8 text-center text-xs text-slate-500">
                        Already have an account?{' '}
                        <Link href="/login" className="text-teal-400 hover:underline">
                            Sign in to portal
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

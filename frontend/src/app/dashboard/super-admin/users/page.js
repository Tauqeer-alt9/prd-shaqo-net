'use client';

import { useState, useEffect } from 'react';
import { useAuth, getApiBase } from '@/context/AuthContext';
import DashboardLayout from '@/components/DashboardLayout';
import { Trash2, UserPlus, ToggleLeft, ToggleRight, X, AlertTriangle } from 'lucide-react';

export default function UserManagementPage() {
    const { getAuthHeaders } = useAuth();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [error, setError] = useState('');
    
    // Form fields for new user
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [roleId, setRoleId] = useState(4); // default candidate

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const apiBase = getApiBase();
            const res = await fetch(`${apiBase}/users`, {
                headers: getAuthHeaders()
            });
            const data = await res.json();
            if (res.ok) setUsers(data);
        } catch (err) {
            console.error('Error fetching users:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    // Create User
    const handleAddUser = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const apiBase = getApiBase();
            const res = await fetch(`${apiBase}/users`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...getAuthHeaders()
                },
                body: JSON.stringify({ name, email, password, role_id: parseInt(roleId, 10) })
            });
            
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Failed to create user.');

            setShowAddModal(false);
            setName('');
            setEmail('');
            setPassword('');
            setRoleId(4);
            fetchUsers();
        } catch (err) {
            setError(err.message);
        }
    };

    // Toggle Status
    const handleToggleStatus = async (userId, currentStatus) => {
        const nextStatus = currentStatus === 'active' ? 'inactive' : 'active';
        try {
            const apiBase = getApiBase();
            const res = await fetch(`${apiBase}/users/${userId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    ...getAuthHeaders()
                },
                body: JSON.stringify({ status: nextStatus })
            });

            if (res.ok) fetchUsers();
        } catch (err) {
            console.error('Toggle status failed:', err);
        }
    };

    // Delete User
    const handleDeleteUser = async (userId) => {
        if (!confirm('Are you absolutely sure you want to delete this user?')) return;
        try {
            const apiBase = getApiBase();
            const res = await fetch(`${apiBase}/users/${userId}`, {
                method: 'DELETE',
                headers: getAuthHeaders()
            });
            if (res.ok) fetchUsers();
        } catch (err) {
            console.error('Delete user failed:', err);
        }
    };

    return (
        <DashboardLayout allowedRoleIds={[1]}>
            <div className="space-y-6 relative z-10">
                {/* Header Actions */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-black tracking-tight text-white mb-1">User Directory</h1>
                        <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
                            Manage Platform Credentials, Staff, and Roles
                        </p>
                    </div>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-white font-semibold text-xs tracking-wide transition-all shadow-lg shadow-teal-500/20 active:scale-[0.98] cursor-pointer"
                    >
                        <UserPlus className="w-4 h-4" />
                        Create Portal User
                    </button>
                </div>

                {/* Users Table */}
                <div className="bg-slate-900/60 backdrop-blur-md rounded-3xl border border-slate-800 shadow-xl overflow-hidden">
                    <div className="p-6 border-b border-slate-800">
                        <h3 className="text-sm font-bold text-white">All Platform Users</h3>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-slate-800 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                                    <th className="px-6 py-4">ID</th>
                                    <th className="px-6 py-4">Name / Bio</th>
                                    <th className="px-6 py-4">Email</th>
                                    <th className="px-6 py-4">System Role</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/50 text-xs">
                                {loading ? (
                                    <tr>
                                        <td colSpan="6" className="text-center py-12 text-slate-500">
                                            <div className="w-6 h-6 border-2 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                                            Loading users registry...
                                        </td>
                                    </tr>
                                ) : users.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="text-center py-12 text-slate-500">
                                            No registered users found.
                                        </td>
                                    </tr>
                                ) : (
                                    users.map((item) => (
                                        <tr key={item.id} className="hover:bg-slate-800/10 transition-colors">
                                            <td className="px-6 py-4 text-slate-500 font-mono font-semibold">#{item.id}</td>
                                            <td className="px-6 py-4 font-bold text-slate-200">{item.name || 'Portal User'}</td>
                                            <td className="px-6 py-4 text-slate-400 font-mono">{item.email}</td>
                                            <td className="px-6 py-4">
                                                <span className="px-2 py-0.5 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 text-[9px] font-extrabold uppercase tracking-wider">
                                                    {item.role}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider border ${
                                                    item.status === 'active'
                                                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                                                        : 'bg-red-500/10 border-red-500/20 text-red-400'
                                                }`}>
                                                    {item.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right space-x-2">
                                                <button
                                                    onClick={() => handleToggleStatus(item.id, item.status)}
                                                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-all border border-slate-700/50 cursor-pointer"
                                                    title={item.status === 'active' ? 'Deactivate user' : 'Activate user'}
                                                >
                                                    {item.status === 'active' ? (
                                                        <ToggleRight className="w-3.5 h-3.5 text-teal-400" />
                                                    ) : (
                                                        <ToggleLeft className="w-3.5 h-3.5 text-slate-500" />
                                                    )}
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteUser(item.id)}
                                                    className="p-2 rounded-lg bg-slate-800 hover:bg-red-500/10 text-slate-400 hover:text-red-400 transition-all border border-slate-700/50 hover:border-red-500/20 cursor-pointer"
                                                    title="Delete user"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Add User Modal */}
                {showAddModal && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-fade-in">
                        <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden relative">
                            {/* Modal Header */}
                            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-800 bg-slate-950/40">
                                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Create Portal User</h3>
                                <button
                                    onClick={() => setShowAddModal(false)}
                                    className="p-1 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-all cursor-pointer"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Modal Body */}
                            <form onSubmit={handleAddUser} className="p-6 space-y-4">
                                {error && (
                                    <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-500/30 text-red-400 text-xs">
                                        {error}
                                    </div>
                                )}

                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                                        Full Name
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Liban Farah"
                                        className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 text-white placeholder-slate-600 outline-none text-xs transition-all"
                                    />
                                </div>

                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                                        Email Address
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="staff@shaqo.com"
                                        className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 text-white placeholder-slate-600 outline-none text-xs transition-all"
                                    />
                                </div>

                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                                        Password
                                    </label>
                                    <input
                                        type="password"
                                        required
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••••••"
                                        className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 text-white placeholder-slate-600 outline-none text-xs transition-all"
                                    />
                                </div>

                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                                        Assigned System Role
                                    </label>
                                    <select
                                        value={roleId}
                                        onChange={(e) => setRoleId(e.target.value)}
                                        className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-teal-500 text-white outline-none text-xs transition-all"
                                    >
                                        <option value={2}>Staff (Operational Access)</option>
                                        <option value={3}>Employer (Post Vacancies)</option>
                                        <option value={4}>Candidate (Apply for Jobs)</option>
                                    </select>
                                </div>

                                <button
                                    type="submit"
                                    className="w-full py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-white font-semibold text-xs transition-all shadow-lg shadow-teal-500/20 mt-2"
                                >
                                    Register Account
                                </button>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}

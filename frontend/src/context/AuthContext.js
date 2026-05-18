'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const AuthContext = createContext();

export const getApiBase = () => {
    return '/api';
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        // Load session on startup
        const storedUser = localStorage.getItem('user');
        const storedToken = localStorage.getItem('token');

        if (storedUser && storedToken) {
            setUser(JSON.parse(storedUser));
            setToken(storedToken);
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        try {
            const apiBase = getApiBase();
            const res = await fetch(`${apiBase}/users/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Login failed.');

            localStorage.setItem('user', JSON.stringify(data.user));
            localStorage.setItem('token', data.token);

            setUser(data.user);
            setToken(data.token);

            // Redirect based on role
            // 1: Super Admin -> /dashboard/super-admin
            // 2: Staff -> /dashboard/staff
            // 3: Employer -> /dashboard/employer
            // 4: Candidate -> /dashboard/candidate
            const roleId = parseInt(data.user.role_id, 10);
            if (roleId === 1) router.push('/dashboard/super-admin');
            else if (roleId === 2) router.push('/dashboard/staff');
            else if (roleId === 3) router.push('/dashboard/employer');
            else router.push('/dashboard/candidate');

            return { success: true };
        } catch (err) {
            console.error('Login error:', err);
            return { success: false, error: err.message };
        }
    };

    const register = async (name, email, password, roleId) => {
        try {
            const apiBase = getApiBase();
            const res = await fetch(`${apiBase}/users/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password, role_id: roleId })
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Registration failed.');

            localStorage.setItem('user', JSON.stringify(data.user));
            localStorage.setItem('token', data.token);

            setUser(data.user);
            setToken(data.token);

            // Redirect based on role
            const parsedRoleId = parseInt(data.user.role_id, 10);
            if (parsedRoleId === 1) router.push('/dashboard/super-admin');
            else if (parsedRoleId === 2) router.push('/dashboard/staff');
            else if (parsedRoleId === 3) router.push('/dashboard/employer');
            else router.push('/dashboard/candidate');

            return { success: true };
        } catch (err) {
            console.error('Registration error:', err);
            return { success: false, error: err.message };
        }
    };

    const logout = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        setUser(null);
        setToken(null);
        router.push('/login');
    };

    const getAuthHeaders = () => {
        return token ? { 'Authorization': `Bearer ${token}` } : {};
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, login, register, logout, getAuthHeaders }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);

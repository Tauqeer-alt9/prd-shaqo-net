// guard.js — Role-Based Authentication Guard
(function () {
    const publicPages = ['landing.html', 'features.html', 'about.html', 'login.html', 'signup.html'];

    // Pages only Super Admin (role_id=1) can access
    const adminOnlyPages = ['admin.html', 'admin-user-dash.html', 'admin-jobs-board.html', 'admin-tenders.html'];

    // Pages only Staff (role_id=2) can access
    const staffOnlyPages = ['staff.html'];

    // Pages only Marketplace Admin (role_id=5) and Super Admin (role_id=1) can access
    const marketplaceAdminPages = ['marketplace-admin.html'];

    // Pages only Employers (role_id=3) can access
    const employerOnlyPages = ['employer-dashboard.html', 'post-job.html'];

    const path = window.location.pathname;
    let page = path.split('/').pop() || '';

    // Root path handling
    if (path === '/' || path === '' || page === '') {
        const token = localStorage.getItem('token');
        if (token) {
            window.location.replace('index.html');
        } else {
            window.location.replace('landing.html');
        }
        return;
    }

    const token = localStorage.getItem('token');
    const userRaw = localStorage.getItem('user');
    const isPublicPage = publicPages.includes(page);

    // Not logged in → send to login
    if (!token && !isPublicPage) {
        console.warn('[GUARD] No token — redirecting to login');
        window.location.replace('login.html');
        return;
    }

    // Already logged in → don't let them hit login/signup again
    if (token && (page === 'login.html' || page === 'signup.html')) {
        const user = userRaw ? JSON.parse(userRaw) : null;
        const roleId = user ? user.role_id : 4;
        if (roleId === 1) window.location.replace('admin.html');
        else if (roleId === 2) window.location.replace('staff.html');
        else if (roleId === 5) window.location.replace('marketplace-admin.html');
        else if (roleId === 3) window.location.replace('employer-dashboard.html');
        else window.location.replace('index.html');
        return;
    }

    // Role-based page protection
    if (token && userRaw) {
        const user = JSON.parse(userRaw);
        const roleId = user.role_id;

        // Non-admins trying to access admin.html → kick out
        if (adminOnlyPages.includes(page) && roleId !== 1) {
            console.warn('[GUARD] Unauthorized access to admin page — role:', roleId);
            window.location.replace('login.html');
            return;
        }

        // Non-staff trying to access staff.html → kick out
        if (staffOnlyPages.includes(page) && roleId !== 2) {
            console.warn('[GUARD] Unauthorized access to staff page — role:', roleId);
            window.location.replace('login.html');
            return;
        }

        // Non-marketplace admins trying to access marketplace-admin.html → kick out
        if (marketplaceAdminPages.includes(page) && roleId !== 5 && roleId !== 1) {
            console.warn('[GUARD] Unauthorized access to marketplace admin page — role:', roleId);
            window.location.replace('login.html');
            return;
        }

        // Non-employers trying to access employer pages → kick out
        if (employerOnlyPages.includes(page) && roleId !== 3 && roleId !== 1) {
            console.warn('[GUARD] Unauthorized access to employer page — role:', roleId);
            window.location.replace('index.html');
            return;
        }
    }
})();

// Global logout function
window.logoutUser = function () {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.replace('login.html');
};

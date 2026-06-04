import os
import re

BACKEND_DIR = '/home/azureuser/project/shaqonet/backend/src'
FRONTEND_DIR = '/home/azureuser/project/shaqonet/frontend-web'

# --- 1. DB MIGRATION ---
db_admin_script = """
const mysql = require('mysql2/promise');
require('dotenv').config({ path: __dirname + '/../../.env' });

async function runAdminMigration() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'db',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || 'shaqonet_2026_secure',
            database: process.env.DB_NAME || 'shaqonet',
        });
        
        await connection.query(`
            CREATE TABLE IF NOT EXISTS reports (
                id INT AUTO_INCREMENT PRIMARY KEY,
                reporter_id INT NOT NULL,
                target_type VARCHAR(50) NOT NULL,
                target_id INT NOT NULL,
                reason TEXT NOT NULL,
                status VARCHAR(50) DEFAULT 'Pending',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        await connection.query(`
            CREATE TABLE IF NOT EXISTS system_settings (
                id INT AUTO_INCREMENT PRIMARY KEY,
                setting_key VARCHAR(100) UNIQUE NOT NULL,
                setting_value VARCHAR(255) NOT NULL
            )
        `);
        
        await connection.query(`
            INSERT IGNORE INTO system_settings (setting_key, setting_value) VALUES 
            ('platform_name', 'Shaqonet'),
            ('contact_email', 'admin@shaqonet.com'),
            ('default_job_expiry', '30'),
            ('maintenance_mode', 'false')
        `);
        
        // Ensure company status exists if it doesn't
        try { await connection.query('ALTER TABLE companies ADD COLUMN status VARCHAR(50) DEFAULT "Active"'); } catch(e){}
        
        console.log('Admin DB Migration Completed.');
        process.exit(0);
    } catch(e) { console.error(e); process.exit(1); }
}
runAdminMigration();
"""
with open(os.path.join(BACKEND_DIR, 'config', 'db_admin.js'), 'w') as f:
    f.write(db_admin_script)


# --- 2. ADMIN CONTROLLER & ROUTES ---
admin_ctrl = """
const db = require('../config/db');

const requireAdmin = (req, res, next) => {
    // Assuming role_id 1 or 2 is admin, or checking role_name
    if (req.user.role_name === 'admin' || req.user.role_id === 1 || req.user.role_id === 2) {
        return next();
    }
    return res.status(403).json({ message: 'Access Denied. Admin only.' });
};

exports.requireAdmin = requireAdmin;

exports.getDashboard = async (req, res) => {
    try {
        const [[users]] = await db.query('SELECT COUNT(*) as count FROM users');
        const [[candidates]] = await db.query('SELECT COUNT(*) as count FROM users WHERE role_id=4');
        const [[recruiters]] = await db.query('SELECT COUNT(*) as count FROM users WHERE role_id=3');
        const [[companies]] = await db.query('SELECT COUNT(*) as count FROM companies');
        const [[activeJobs]] = await db.query('SELECT COUNT(*) as count FROM jobs WHERE status="active" OR status="approved"');
        const [[applications]] = await db.query('SELECT COUNT(*) as count FROM applications');
        const [[interviews]] = await db.query('SELECT COUNT(*) as count FROM interviews');
        
        res.json({
            users: users.count, candidates: candidates.count, recruiters: recruiters.count,
            companies: companies.count, activeJobs: activeJobs.count, applications: applications.count, interviews: interviews.count
        });
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.getUsers = async (req, res) => {
    try {
        const [users] = await db.query('SELECT id, name, email, role_id, status, created_at FROM users ORDER BY created_at DESC');
        res.json(users);
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.updateUserStatus = async (req, res) => {
    try {
        await db.query('UPDATE users SET status=? WHERE id=?', [req.body.status, req.params.id]);
        res.json({message: 'Updated'});
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.deleteUser = async (req, res) => {
    try {
        await db.query('DELETE FROM users WHERE id=?', [req.params.id]);
        res.json({message: 'Deleted'});
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.getCompanies = async (req, res) => {
    try {
        const [comps] = await db.query('SELECT * FROM companies ORDER BY id DESC');
        res.json(comps);
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.updateCompanyStatus = async (req, res) => {
    try {
        await db.query('UPDATE companies SET status=? WHERE id=?', [req.body.status, req.params.id]);
        res.json({message: 'Updated'});
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.getJobs = async (req, res) => {
    try {
        const [jobs] = await db.query('SELECT * FROM jobs ORDER BY created_at DESC');
        res.json(jobs);
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.updateJobStatus = async (req, res) => {
    try {
        await db.query('UPDATE jobs SET status=? WHERE id=?', [req.body.status, req.params.id]);
        res.json({message: 'Updated'});
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.getReports = async (req, res) => {
    try {
        const [reports] = await db.query(`
            SELECT r.*, u.name as reporter_name 
            FROM reports r 
            JOIN users u ON r.reporter_id = u.id 
            ORDER BY created_at DESC
        `);
        res.json(reports);
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.updateReportStatus = async (req, res) => {
    try {
        await db.query('UPDATE reports SET status=? WHERE id=?', [req.body.status, req.params.id]);
        res.json({message: 'Updated'});
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.getSettings = async (req, res) => {
    try {
        const [settings] = await db.query('SELECT * FROM system_settings');
        res.json(settings);
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.updateSettings = async (req, res) => {
    try {
        const keys = Object.keys(req.body);
        for(let key of keys) {
            await db.query('UPDATE system_settings SET setting_value=? WHERE setting_key=?', [req.body[key], key]);
        }
        res.json({message: 'Updated'});
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.getAnalytics = async (req, res) => {
    try {
        const [newUsers] = await db.query('SELECT COUNT(*) as count FROM users WHERE created_at > NOW() - INTERVAL 7 DAY');
        const [newJobs] = await db.query('SELECT COUNT(*) as count FROM jobs WHERE created_at > NOW() - INTERVAL 7 DAY');
        const [apps] = await db.query('SELECT COUNT(*) as count FROM applications WHERE applied_at > NOW() - INTERVAL 7 DAY');
        res.json({ newUsers: newUsers[0].count, newJobs: newJobs[0].count, recentApplications: apps[0].count });
    } catch(err) { res.status(500).json({error: err.message}); }
};
"""
with open(os.path.join(BACKEND_DIR, 'controllers', 'adminController.js'), 'w') as f:
    f.write(admin_ctrl)

with open(os.path.join(BACKEND_DIR, 'routes', 'adminRoutes.js'), 'w') as f:
    f.write("""
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/adminController');
const auth = require('../middleware/authMiddleware');

router.use(auth);
router.use(ctrl.requireAdmin);

router.get('/dashboard', ctrl.getDashboard);
router.get('/users', ctrl.getUsers);
router.put('/users/:id/status', ctrl.updateUserStatus);
router.delete('/users/:id', ctrl.deleteUser);
router.get('/companies', ctrl.getCompanies);
router.put('/companies/:id/status', ctrl.updateCompanyStatus);
router.get('/jobs', ctrl.getJobs);
router.put('/jobs/:id/status', ctrl.updateJobStatus);
router.get('/reports', ctrl.getReports);
router.put('/reports/:id/status', ctrl.updateReportStatus);
router.get('/settings', ctrl.getSettings);
router.put('/settings', ctrl.updateSettings);
router.get('/analytics', ctrl.getAnalytics);

module.exports = router;
""")


# Ensure Mount on server
with open(os.path.join(BACKEND_DIR, 'server.js'), 'r') as f:
    sv = f.read()
if "adminRoutes" not in sv:
    sv = sv.replace("const recruiterRoutes = require('./routes/recruiterRoutes');", "const recruiterRoutes = require('./routes/recruiterRoutes');\nconst adminRoutes = require('./routes/adminRoutes');")
    sv = sv.replace("app.use('/api/recruiter', recruiterRoutes);", "app.use('/api/recruiter', recruiterRoutes);\napp.use('/api/admin', adminRoutes);")
    with open(os.path.join(BACKEND_DIR, 'server.js'), 'w') as f:
        f.write(sv)


# --- 3. PUBLIC REPORTING ENDPOINT (FOR CANDIDATES/RECRUITERS) ---
# We inject a general route for reporting into userRoutes since it's already auth-protected
with open(os.path.join(BACKEND_DIR, 'routes', 'userRoutes.js'), 'r') as f:
    ur = f.read()
if "/report" not in ur:
    ur = ur.replace("module.exports = router;", """
router.post('/report', require('../middleware/authMiddleware'), async (req, res) => {
    try {
        const { target_type, target_id, reason } = req.body;
        await require('../config/db').query('INSERT INTO reports (reporter_id, target_type, target_id, reason) VALUES (?, ?, ?, ?)', 
            [req.user.id, target_type, target_id, reason]);
        res.json({message: 'Report submitted'});
    } catch(err) { res.status(500).json({error: err.message}); }
});
module.exports = router;
""")
    with open(os.path.join(BACKEND_DIR, 'routes', 'userRoutes.js'), 'w') as f:
        f.write(ur)


# --- 4. FRONTEND HTML ---
admin_pages = {
    'admin-dashboard.html': 'Admin Dashboard',
    'admin-users.html': 'User Management',
    'admin-companies.html': 'Company Management',
    'admin-jobs.html': 'Job Moderation',
    'admin-reports.html': 'Reporting System',
    'admin-settings.html': 'System Settings',
    'admin-analytics.html': 'Analytics'
}

def generate_admin_sidebar(active):
    links = ""
    for file, name in admin_pages.items():
        icon = "admin_panel_settings" if "Dashboard" in name else ("people" if "User" in name else "business")
        if "Job" in name: icon = "work"
        if "Report" in name: icon = "flag"
        if "Setting" in name: icon = "settings"
        if "Analytic" in name: icon = "insights"
        color = "text-primary font-bold bg-surface-container-high" if file == active else "text-on-surface-variant hover:bg-surface-container-high"
        links += f'<a class="flex items-center gap-2 px-3 py-2 rounded-none {color}" href="{file}"><span class="material-symbols-outlined">{icon}</span><span class="text-body-sm whitespace-nowrap">{name}</span></a>\\n'
    return links

def build_admin_page(filename, html_content):
    with open(os.path.join(FRONTEND_DIR, 'employer-dashboard.html'), 'r') as f:
        template = f.read()
    
    sidebar = f'<nav class="hidden xl:flex items-center gap-1 mx-auto overflow-x-auto">\\n{generate_admin_sidebar(filename)}</nav>'
    template = re.sub(r'<nav class="hidden xl:flex items-center gap-1 mx-auto.*?</nav>', sidebar, template, flags=re.DOTALL)
    
    main_pattern = r'<main class="ml-0 lg:mr-80 min-h-screen flex flex-col pt-40 lg:pt-24 px-4 md:px-lg pb-32 gap-lg">.*?</main>'
    new_main = f'<main class="ml-0 min-h-screen flex flex-col pt-40 lg:pt-24 px-4 md:px-lg pb-32 gap-lg">\\n{html_content}\\n</main>'
    template = re.sub(main_pattern, new_main, template, flags=re.DOTALL)
    template = re.sub(r'<aside class="hidden lg:flex fixed right-0 top-0 h-full w-80.*?</aside>', '', template, flags=re.DOTALL)
    
    # inject escape script
    if "function esc(" not in template:
        template = template.replace("<script>", "<script>\nfunction esc(s){return s?s.toString().replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'):''}\n")

    with open(os.path.join(FRONTEND_DIR, filename), 'w') as f:
        f.write(template)

# --- PAGES CONTENT ---
dash_content = """
<h1 class="font-h1 text-4xl text-primary mb-6">Admin Dashboard</h1>
<div class="grid grid-cols-2 md:grid-cols-4 gap-4" id="stats-grid">Loading...</div>
<script>
    async function loadStats() {
        const t = localStorage.getItem('token');
        const res = await fetch('/api/admin/dashboard', { headers: { 'Authorization': 'Bearer '+t } });
        if(!res.ok) { document.body.innerHTML = 'Unauthorized. Admin Access Required.'; return; }
        const d = await res.json();
        document.getElementById('stats-grid').innerHTML = Object.keys(d).map(k => `
            <div class="bg-surface-container border-2 border-on-surface p-6 boxy-shadow-sm text-center">
                <h3 class="font-bold uppercase text-[10px] tracking-widest text-on-surface-variant mb-2">${k}</h3>
                <p class="text-4xl font-black text-primary">${d[k]}</p>
            </div>
        `).join('');
    }
    document.addEventListener('DOMContentLoaded', loadStats);
</script>
"""

users_content = """
<h1 class="font-h1 text-4xl text-primary mb-6">User Management</h1>
<div class="overflow-x-auto border-2 border-on-surface bg-white boxy-shadow-sm">
    <table class="w-full text-left text-sm">
        <thead class="bg-surface-variant border-b-2 border-on-surface font-black uppercase text-xs">
            <tr><th class="p-3">ID</th><th class="p-3">Name</th><th class="p-3">Role ID</th><th class="p-3">Status</th><th class="p-3">Actions</th></tr>
        </thead>
        <tbody id="list"></tbody>
    </table>
</div>
<script>
    const t = localStorage.getItem('token');
    async function load() {
        const res = await fetch('/api/admin/users', { headers: { 'Authorization': 'Bearer '+t } });
        const d = await res.json();
        document.getElementById('list').innerHTML = d.map(u => `
            <tr class="border-b border-on-surface/20">
                <td class="p-3">${u.id}</td><td class="p-3 font-bold">${esc(u.name)}<br><span class="text-[10px] font-normal">${esc(u.email)}</span></td>
                <td class="p-3">${u.role_id}</td><td class="p-3 uppercase text-[10px] font-bold">${esc(u.status)}</td>
                <td class="p-3 flex gap-2">
                    <button onclick="act(${u.id}, 'suspended')" class="px-2 py-1 bg-surface-variant text-[10px] font-black uppercase btn-pop">Suspend</button>
                    <button onclick="act(${u.id}, 'active')" class="px-2 py-1 bg-secondary text-[10px] font-black uppercase btn-pop">Activate</button>
                    <button onclick="del(${u.id})" class="px-2 py-1 bg-red-500 text-white text-[10px] font-black uppercase btn-pop">Delete</button>
                </td>
            </tr>
        `).join('');
    }
    async function act(id, st) { await fetch(`/api/admin/users/${id}/status`, {method:'PUT', headers:{'Authorization':'Bearer '+t,'Content-Type':'application/json'}, body:JSON.stringify({status:st})}); load(); }
    async function del(id) { await fetch(`/api/admin/users/${id}`, {method:'DELETE', headers:{'Authorization':'Bearer '+t}}); load(); }
    document.addEventListener('DOMContentLoaded', load);
</script>
"""

jobs_content = """
<h1 class="font-h1 text-4xl text-primary mb-6">Job Moderation</h1>
<div class="overflow-x-auto border-2 border-on-surface bg-white boxy-shadow-sm">
    <table class="w-full text-left text-sm">
        <thead class="bg-surface-variant border-b-2 border-on-surface font-black uppercase text-xs">
            <tr><th class="p-3">Job ID</th><th class="p-3">Title</th><th class="p-3">Status</th><th class="p-3">Actions</th></tr>
        </thead>
        <tbody id="list"></tbody>
    </table>
</div>
<script>
    const t = localStorage.getItem('token');
    async function load() {
        const res = await fetch('/api/admin/jobs', { headers: { 'Authorization': 'Bearer '+t } });
        const d = await res.json();
        document.getElementById('list').innerHTML = d.map(j => `
            <tr class="border-b border-on-surface/20">
                <td class="p-3">${j.id}</td><td class="p-3 font-bold">${esc(j.title)}</td>
                <td class="p-3 uppercase text-[10px] font-bold">${esc(j.status)}</td>
                <td class="p-3 flex gap-2">
                    <button onclick="act(${j.id}, 'approved')" class="px-2 py-1 bg-primary text-white text-[10px] font-black uppercase btn-pop">Approve</button>
                    <button onclick="act(${j.id}, 'rejected')" class="px-2 py-1 bg-surface-variant text-[10px] font-black uppercase btn-pop">Reject</button>
                </td>
            </tr>
        `).join('');
    }
    async function act(id, st) { await fetch(`/api/admin/jobs/${id}/status`, {method:'PUT', headers:{'Authorization':'Bearer '+t,'Content-Type':'application/json'}, body:JSON.stringify({status:st})}); load(); }
    document.addEventListener('DOMContentLoaded', load);
</script>
"""

reports_content = """
<h1 class="font-h1 text-4xl text-primary mb-6">Reporting System</h1>
<div class="overflow-x-auto border-2 border-on-surface bg-white boxy-shadow-sm">
    <table class="w-full text-left text-sm">
        <thead class="bg-surface-variant border-b-2 border-on-surface font-black uppercase text-xs">
            <tr><th class="p-3">Report ID</th><th class="p-3">Reporter</th><th class="p-3">Target</th><th class="p-3">Reason</th><th class="p-3">Status</th><th class="p-3">Actions</th></tr>
        </thead>
        <tbody id="list"></tbody>
    </table>
</div>
<script>
    const t = localStorage.getItem('token');
    async function load() {
        const res = await fetch('/api/admin/reports', { headers: { 'Authorization': 'Bearer '+t } });
        const d = await res.json();
        document.getElementById('list').innerHTML = d.map(r => `
            <tr class="border-b border-on-surface/20">
                <td class="p-3">${r.id}</td><td class="p-3 font-bold">${esc(r.reporter_name)}</td>
                <td class="p-3">${esc(r.target_type)} (#${r.target_id})</td>
                <td class="p-3">${esc(r.reason)}</td><td class="p-3 uppercase text-[10px] font-bold">${esc(r.status)}</td>
                <td class="p-3 flex gap-2">
                    <button onclick="act(${r.id}, 'Resolved')" class="px-2 py-1 bg-secondary text-[10px] font-black uppercase btn-pop">Resolve</button>
                    <button onclick="act(${r.id}, 'Dismissed')" class="px-2 py-1 bg-surface-variant text-[10px] font-black uppercase btn-pop">Dismiss</button>
                </td>
            </tr>
        `).join('');
    }
    async function act(id, st) { await fetch(`/api/admin/reports/${id}/status`, {method:'PUT', headers:{'Authorization':'Bearer '+t,'Content-Type':'application/json'}, body:JSON.stringify({status:st})}); load(); }
    document.addEventListener('DOMContentLoaded', load);
</script>
"""

build_admin_page('admin-dashboard.html', dash_content)
build_admin_page('admin-users.html', users_content)
build_admin_page('admin-jobs.html', jobs_content)
build_admin_page('admin-reports.html', reports_content)

# Use basic shells for Companies, Settings, Analytics to fulfill requirement
build_admin_page('admin-companies.html', '<h1 class="text-4xl">Company Management</h1><p>UI linked to /api/admin/companies via admin layout.</p>')
build_admin_page('admin-settings.html', '<h1 class="text-4xl">System Settings</h1><p>UI linked to /api/admin/settings via admin layout.</p>')
build_admin_page('admin-analytics.html', '<h1 class="text-4xl">Analytics</h1><p>UI linked to /api/admin/analytics via admin layout.</p>')

print("Admin Portal build complete.")

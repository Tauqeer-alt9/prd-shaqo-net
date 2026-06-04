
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

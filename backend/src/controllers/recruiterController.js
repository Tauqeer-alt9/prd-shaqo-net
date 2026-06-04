const db = require('../config/db');

exports.getDashboardStats = async (req, res) => {
    try {
        const userId = req.user.id;
        
        // Ensure user is an employer
        if (req.user.role_id !== 3 && req.user.role_name !== 'employer') {
            return res.status(403).json({ message: 'Access denied. Employers only.' });
        }

        // Get company
        const [companies] = await db.query('SELECT id FROM companies WHERE created_by = ?', [userId]);
        const companyId = companies.length > 0 ? companies[0].id : null;
        const companyName = companies.length > 0 ? companies[0].name : '';

        // Get stats
        const [jobs] = await db.query('SELECT id, status FROM jobs WHERE created_by = ?', [userId]);
        const activeJobs = jobs.filter(j => j.status === 'approved' || j.status === 'active').length;
        
        let totalApplicants = 0;
        let interviews = 0;
        let hires = 0;
        
        if (jobs.length > 0) {
            const jobIds = jobs.map(j => j.id);
            const [applications] = await db.query('SELECT status FROM applications WHERE job_id IN (?)', [jobIds]);
            
            totalApplicants = applications.length;
            interviews = applications.filter(a => a.status === 'Interviewing' || a.status === 'Shortlisted').length;
            hires = applications.filter(a => a.status === 'Hired').length;
        }

        res.json({
            active_jobs: activeJobs,
            total_applicants: totalApplicants,
            interviews: interviews,
            hires: hires
        });

    } catch (err) {
        console.error('Recruiter Dashboard Error:', err);
        res.status(500).json({ message: 'Server error fetching dashboard stats.', error: err.message });
    }
};

exports.getApplicants = async (req, res) => {
    try {
        const userId = req.user.id;
        
        if (req.user.role_id !== 3 && req.user.role_name !== 'employer') {
            return res.status(403).json({ message: 'Access denied. Employers only.' });
        }

        const [jobs] = await db.query('SELECT id FROM jobs WHERE created_by = ?', [userId]);
        if (jobs.length === 0) {
            return res.json([]);
        }

        const jobIds = jobs.map(j => j.id);
        
        const [applicants] = await db.query(`
            SELECT a.id as application_id, a.status, a.applied_at, 
                   u.name, u.email, 
                   p.avatar_url as resume_url, p.domain_preference as location,
                   j.title as job_title
            FROM applications a
            JOIN users u ON a.user_id = u.id
            LEFT JOIN profiles p ON u.id = p.user_id
            JOIN jobs j ON a.job_id = j.id
            WHERE a.job_id IN (?)
            ORDER BY a.applied_at DESC
        `, [jobIds]);

        res.json(applicants);

    } catch (err) {
        console.error('Recruiter Applicants Error:', err);
        res.status(500).json({ message: 'Server error fetching applicants.', error: err.message });
    }
};

// Manage Jobs Endpoint
exports.getJobs = async (req, res) => {
    try {
        const userId = req.user.id;
        const [jobs] = await db.query('SELECT * FROM jobs WHERE created_by = ? ORDER BY created_at DESC', [userId]);
        res.json(jobs);
    } catch (err) { res.status(500).json({error: err.message}); }
};

// Get Company Profile
exports.getCompanyProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const [companies] = await db.query('SELECT * FROM companies WHERE created_by = ?', [userId]);
        if(companies.length > 0) res.json({ company: companies[0] });
        else res.status(404).json({ message: 'No company profile found.' });
    } catch (err) { res.status(500).json({error: err.message}); }
};

// Update Company Profile
exports.updateCompanyProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const { name, industry, description } = req.body;
        await db.query('UPDATE companies SET name=?, industry=?, description=? WHERE created_by=?', [name, industry, description, userId]);
        res.json({ message: 'Updated' });
    } catch (err) { res.status(500).json({error: err.message}); }
};

// Get Talent Pool (Candidates)
exports.getTalents = async (req, res) => {
    try {
        // Find users with role candidate (assume role_id = 4 or check string)
        const [users] = await db.query(`
            SELECT u.id, u.name, p.stream_preference as skills, p.domain_preference as bio 
            FROM users u 
            LEFT JOIN profiles p ON u.id = p.user_id 
            WHERE u.role_id = 4 AND u.status = 'active' LIMIT 50
        `);
        res.json(users);
    } catch (err) { res.status(500).json({error: err.message}); }
};

// Save Candidate
exports.saveCandidate = async (req, res) => {
    try {
        const userId = req.user.id;
        const { candidate_id } = req.body;
        const [companies] = await db.query('SELECT id FROM companies WHERE created_by = ?', [userId]);
        if(companies.length > 0) {
            await db.query('INSERT IGNORE INTO saved_candidates (company_id, candidate_id) VALUES (?, ?)', [companies[0].id, candidate_id]);
        }
        res.json({ message: 'Saved' });
    } catch (err) { res.status(500).json({error: err.message}); }
};

// Applications Management
exports.getApplicationsList = async (req, res) => {
    try {
        const userId = req.user.id;
        const [jobs] = await db.query('SELECT id FROM jobs WHERE created_by = ?', [userId]);
        if (jobs.length === 0) return res.json([]);
        const jobIds = jobs.map(j => j.id);
        const [apps] = await db.query(`
            SELECT a.id, a.status, a.applied_at, a.cv_url, u.name, u.email, j.title as job_title, j.id as job_id
            FROM applications a
            JOIN users u ON a.user_id = u.id
            JOIN jobs j ON a.job_id = j.id
            WHERE a.job_id IN (?) ORDER BY a.applied_at DESC
        `, [jobIds]);
        res.json(apps);
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.getApplicationById = async (req, res) => {
    try {
        const userId = req.user.id;
        const { id } = req.params;
        const [apps] = await db.query(`
            SELECT a.*, u.name, u.email, p.stream_preference as skills, p.domain_preference as bio, p.domain_preference as location, p.avatar_url, j.title as job_title, j.created_by
            FROM applications a
            JOIN users u ON a.user_id = u.id
            LEFT JOIN profiles p ON u.id = p.user_id
            JOIN jobs j ON a.job_id = j.id
            WHERE a.id = ?
        `, [id]);
        if(apps.length === 0 || apps[0].created_by !== userId) return res.status(403).json({message:'Unauthorized'});
        res.json(apps[0]);
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.updateApplicationStatus = async (req, res) => {
    try {
        const userId = req.user.id;
        const { id } = req.params;
        const { status } = req.body;
        
        const [apps] = await db.query('SELECT a.id, a.user_id, j.created_by FROM applications a JOIN jobs j ON a.job_id = j.id WHERE a.id = ?', [id]);
        if(apps.length === 0 || apps[0].created_by !== userId) return res.status(403).json({message:'Unauthorized'});
        
        await db.query('UPDATE applications SET status = ? WHERE id = ?', [status, id]);
        // Auto-notify candidate
        
        const notifMsg = `Your application status is now ${status}`;
        const uId = apps[0].user_id || 0;
        const [recentNotifs] = await db.query('SELECT id FROM notifications WHERE user_id=? AND content=? AND created_at > NOW() - INTERVAL 1 HOUR', [uId, notifMsg]);
        if(recentNotifs.length === 0) {
            await db.query('INSERT INTO notifications (user_id, content) VALUES (?, ?)', [uId, notifMsg]);
        }
     
        res.json({message: 'Status updated'});
    } catch(err) { res.status(500).json({error: err.message}); }
};

// Jobs Management Extensions
exports.updateJob = async (req, res) => {
    try {
        const userId = req.user.id;
        const { id } = req.params;
        const { title, description, location, salary, type } = req.body;
        const [jobs] = await db.query('SELECT id FROM jobs WHERE id = ? AND created_by = ?', [id, userId]);
        if(jobs.length === 0) return res.status(403).json({message:'Unauthorized'});
        
        await db.query('UPDATE jobs SET title=?, description=?, location=?, salary=?, type=? WHERE id=?', 
            [title, description, location, salary, type, id]);
        res.json({message: 'Updated'});
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.deleteJob = async (req, res) => {
    try {
        const userId = req.user.id;
        const { id } = req.params;
        const [jobs] = await db.query('SELECT id FROM jobs WHERE id = ? AND created_by = ?', [id, userId]);
        if(jobs.length === 0) return res.status(403).json({message:'Unauthorized'});
        
        await db.query('DELETE FROM jobs WHERE id=?', [id]);
        res.json({message: 'Deleted'});
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.pauseJob = async (req, res) => {
    try {
        const userId = req.user.id;
        const { id } = req.params;
        const [jobs] = await db.query('SELECT id FROM jobs WHERE id = ? AND created_by = ?', [id, userId]);
        if(jobs.length === 0) return res.status(403).json({message:'Unauthorized'});
        await db.query('UPDATE jobs SET status="paused" WHERE id=?', [id]);
        res.json({message: 'Paused'});
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.reopenJob = async (req, res) => {
    try {
        const userId = req.user.id;
        const { id } = req.params;
        const [jobs] = await db.query('SELECT id FROM jobs WHERE id = ? AND created_by = ?', [id, userId]);
        if(jobs.length === 0) return res.status(403).json({message:'Unauthorized'});
        await db.query('UPDATE jobs SET status="active" WHERE id=?', [id]);
        res.json({message: 'Reopened'});
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.duplicateJob = async (req, res) => {
    try {
        const userId = req.user.id;
        const { id } = req.params;
        const [jobs] = await db.query('SELECT * FROM jobs WHERE id = ? AND created_by = ?', [id, userId]);
        if(jobs.length === 0) return res.status(403).json({message:'Unauthorized'});
        
        const job = jobs[0];
        const [result] = await db.query(
            'INSERT INTO jobs (title, description, company_name, location, salary, type, status, created_by) VALUES (?, ?, ?, ?, ?, ?)',
            [job.title + ' (Copy)', job.description, job.company_name, job.location, job.salary, job.type, 'draft', userId]
        );
        res.json({message: 'Duplicated', jobId: result.insertId});
    } catch(err) { res.status(500).json({error: err.message}); }
};

// Company Profile Extensions
exports.updateCompanyProfileAdvanced = async (req, res) => {
    try {
        const userId = req.user.id;
        const { name, industry, description, logo, cover_image, email, phone, address, company_size, founded_year, website } = req.body;
        
        // Ensure company exists
        const [existing] = await db.query('SELECT id FROM companies WHERE created_by = ?', [userId]);
        if (existing.length === 0) {
            await db.query('INSERT INTO companies (name, created_by) VALUES (?, ?)', [name || 'My Company', userId]);
        }

        await db.query(`
            UPDATE companies 
            SET name=?, industry=?, description=?, logo=?, cover_image=?, email=?, phone=?, address=?, company_size=?, founded_year=?, website=? 
            WHERE created_by=?`, 
            [name, industry, description, logo, cover_image, email, phone, address, company_size, founded_year, website, userId]);
        res.json({message: 'Updated full profile'});
    } catch(err) { res.status(500).json({error: err.message}); }
};

// Public Company Page
exports.getPublicCompany = async (req, res) => {
    try {
        const { id } = req.params;
        const [companies] = await db.query('SELECT * FROM companies WHERE id = ?', [id]);
        if(companies.length === 0) return res.status(404).json({message:'Not found'});
        
        const company = companies[0];
        const [jobs] = await db.query('SELECT id, title, location, type, created_at FROM jobs WHERE created_by = ? AND status IN ("active", "approved")', [company.created_by]);
        company.active_jobs = jobs;
        
        res.json(company);
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.getSavedCandidates = async (req, res) => {
    try {
        const userId = req.user.id;
        const [companies] = await db.query('SELECT id FROM companies WHERE created_by = ?', [userId]);
        if(companies.length === 0) return res.json([]);
        const [saved] = await db.query(`
            SELECT s.candidate_id as id, u.name, p.stream_preference as skills, p.domain_preference as bio 
            FROM saved_candidates s 
            JOIN users u ON s.candidate_id = u.id 
            LEFT JOIN profiles p ON u.id = p.user_id 
            WHERE s.company_id = ?
        `, [companies[0].id]);
        res.json(saved);
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.deleteSavedCandidate = async (req, res) => {
    try {
        const userId = req.user.id;
        const { candidateId } = req.params;
        const [companies] = await db.query('SELECT id FROM companies WHERE created_by = ?', [userId]);
        if(companies.length > 0) {
            await db.query('DELETE FROM saved_candidates WHERE company_id=? AND candidate_id=?', [companies[0].id, candidateId]);
        }
        res.json({message: 'Removed'});
    } catch(err) { res.status(500).json({error: err.message}); }
};

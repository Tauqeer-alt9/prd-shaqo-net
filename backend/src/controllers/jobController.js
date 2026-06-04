const db = require('../config/db');

// Get all jobs (Public lists approved jobs, Staff/Admin lists all)
exports.getJobs = async (req, res) => {
    try {
        let queryStr = `
            SELECT j.*, c.id AS company_id 
            FROM jobs j
            LEFT JOIN companies c ON j.created_by = c.created_by
            WHERE j.status = 'approved' 
            ORDER BY j.created_at DESC
        `;
        const params = [];

        // If authenticated and is Staff/Admin, allow viewing pending/rejected
        if (req.user && [1, 2].includes(parseInt(req.user.role_id, 10))) {
            queryStr = `
                SELECT j.*, c.id AS company_id 
                FROM jobs j
                LEFT JOIN companies c ON j.created_by = c.created_by
                ORDER BY j.created_at DESC
            `;
        }

        const [jobs] = await db.query(queryStr, params);
        res.status(200).json(jobs);
    } catch (err) {
        console.error('GetJobs Error:', err);
        res.status(500).json({ message: 'Server error retrieving jobs.', error: err.message });
    }
};

// Get Single Job
exports.getJobById = async (req, res) => {
    try {
        const { id } = req.params;
        const [jobs] = await db.query('SELECT * FROM jobs WHERE id = ?', [id]);
        
        if (jobs.length === 0) {
            return res.status(404).json({ message: 'Job not found.' });
        }

        res.status(200).json(jobs[0]);
    } catch (err) {
        console.error('GetJobById Error:', err);
        res.status(500).json({ message: 'Server error retrieving job.', error: err.message });
    }
};

// Create a Job (Employer, Staff, Super Admin)
exports.createJob = async (req, res) => {
    try {
        let { title, description, company_name, location, salary, type, job_type, salary_min, salary_max } = req.body;
        const userId = req.user ? req.user.id : null;
        const userRoleId = req.user ? parseInt(req.user.role_id, 10) : 4;

        if (!type && job_type) type = job_type;
        if (!salary && (salary_min || salary_max)) {
            salary = `$${salary_min || 0} - $${salary_max || '...'}`;
        }

        if (!company_name) {
            // Fetch company name for this employer
            const [comps] = await db.query('SELECT name FROM companies WHERE created_by = ?', [userId]);
            if (comps.length > 0) company_name = comps[0].name;
            else {
                const [users] = await db.query('SELECT name FROM users WHERE id = ?', [userId]);
                company_name = users[0]?.name || 'Unknown Company';
            }
        }

        if (!title || !description || !company_name || !location || !type) {
            console.log('Missing fields:', { title, description, company_name, location, type, userRoleId });
            return res.status(400).json({ message: 'Missing required job fields.' });
        }

        // Auto-approve all jobs directly for now
        const status = 'approved';

        const [result] = await db.query(
            'INSERT INTO jobs (title, description, company_name, location, salary, type, status, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [title, description, company_name, location, salary || null, type, status, userId]
        );

        res.status(201).json({
            message: 'Job posting submitted successfully.',
            jobId: result.insertId,
            status
        });
    } catch (err) {
        console.error('CreateJob Error:', err);
        res.status(500).json({ message: 'Server error saving job post.', error: err.message });
    }
};

// Update Job Posting
exports.updateJob = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, company_name, location, salary, type, status } = req.body;
        
        const [existing] = await db.query('SELECT * FROM jobs WHERE id = ?', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ message: 'Job not found.' });
        }

        const userRoleId = parseInt(req.user.role_id, 10);
        const userId = req.user.id;
        if (parseInt(req.user.role_id, 10) !== 4) return res.status(403).json({ message: 'Only candidates can apply to jobs.' });

        // Restriction: Employers can only edit their own jobs
        if (userRoleId === 3 && existing[0].created_by !== userId) {
            return res.status(403).json({ message: 'Unauthorized. You do not own this job posting.' });
        }

        // Moderate fields
        const finalStatus = status !== undefined && [1, 2].includes(userRoleId) ? status : existing[0].status;

        await db.query(`
            UPDATE jobs 
            SET title = ?, description = ?, company_name = ?, location = ?, salary = ?, type = ?, status = ?
            WHERE id = ?
        `, [
            title || existing[0].title,
            description || existing[0].description,
            company_name || existing[0].company_name,
            location || existing[0].location,
            salary !== undefined ? salary : existing[0].salary,
            type || existing[0].type,
            finalStatus,
            id
        ]);

        res.status(200).json({ message: 'Job updated successfully.' });
    } catch (err) {
        console.error('UpdateJob Error:', err);
        res.status(500).json({ message: 'Server error updating job post.', error: err.message });
    }
};

// Delete Job posting
exports.deleteJob = async (req, res) => {
    try {
        const { id } = req.params;
        const [existing] = await db.query('SELECT * FROM jobs WHERE id = ?', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ message: 'Job not found.' });
        }

        const userRoleId = parseInt(req.user.role_id, 10);
        const userId = req.user.id;
        if (parseInt(req.user.role_id, 10) !== 4) return res.status(403).json({ message: 'Only candidates can apply to jobs.' });

        if (userRoleId === 3 && existing[0].created_by !== userId) {
            return res.status(403).json({ message: 'Unauthorized. You do not own this job posting.' });
        }

        await db.query('DELETE FROM jobs WHERE id = ?', [id]);
        res.status(200).json({ message: 'Job deleted successfully.' });
    } catch (err) {
        console.error('DeleteJob Error:', err);
        res.status(500).json({ message: 'Server error deleting job post.', error: err.message });
    }
};

// Apply for a Job (Candidate only)
exports.applyJob = async (req, res) => {
    try {
        const { id } = req.params; // job_id
        const { cv_url } = req.body;
        const userId = req.user.id;
        if (parseInt(req.user.role_id, 10) !== 4) return res.status(403).json({ message: 'Only candidates can apply to jobs.' });

        const [existing] = await db.query('SELECT * FROM jobs WHERE id = ? AND status = "approved"', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ message: 'Approved job not found.' });
        }

        // Verify no duplicate application
        const [applied] = await db.query('SELECT * FROM applications WHERE job_id = ? AND user_id = ?', [id, userId]);
        if (applied.length > 0) {
            return res.status(400).json({ message: 'You have already applied to this job.' });
        }

        const [result] = await db.query(
            'INSERT INTO applications (job_id, user_id, cv_url) VALUES (?, ?, ?)',
            [id, userId, cv_url || null]
        );

        res.status(201).json({
            message: 'Application submitted successfully!',
            applicationId: result.insertId
        });
    } catch (err) {
        console.error('ApplyJob Error:', err);
        res.status(500).json({ message: 'Server error submitting application.', error: err.message });
    }
};

// Get Applicants (Employer/Staff/Admin)
exports.getApplicants = async (req, res) => {
    try {
        const userRoleId = parseInt(req.user.role_id, 10);
        const userId = req.user.id;
        if (parseInt(req.user.role_id, 10) !== 4) return res.status(403).json({ message: 'Only candidates can apply to jobs.' });

        let queryStr = `
            SELECT a.id, a.job_id, j.title as job_title, j.company_name, a.user_id, u.name as candidate_name, u.email as candidate_email, a.status, a.cv_url, a.applied_at
            FROM applications a
            JOIN jobs j ON a.job_id = j.id
            JOIN users u ON a.user_id = u.id
        `;
        const params = [];

        // If employer, only fetch applications for jobs they created
        if (userRoleId === 3) {
            queryStr += ' WHERE j.created_by = ?';
            params.push(userId);
        }

        queryStr += ' ORDER BY a.applied_at DESC';

        const [applicants] = await db.query(queryStr, params);
        res.status(200).json(applicants);
    } catch (err) {
        console.error('GetApplicants Error:', err);
        res.status(500).json({ message: 'Server error retrieving applicants.', error: err.message });
    }
};

// Get Candidate Applications (Candidate only)
exports.getMyApplications = async (req, res) => {
    try {
        const userId = req.user.id;
        if (parseInt(req.user.role_id, 10) !== 4) return res.status(403).json({ message: 'Only candidates can apply to jobs.' });
        const [applications] = await db.query(`
            SELECT a.id, a.job_id, j.title as job_title, j.company_name, j.location, j.type, a.status, a.cv_url, a.applied_at
            FROM applications a
            JOIN jobs j ON a.job_id = j.id
            WHERE a.user_id = ?
            ORDER BY a.applied_at DESC
        `, [userId]);

        res.status(200).json(applications);
    } catch (err) {
        console.error('GetMyApplications Error:', err);
        res.status(500).json({ message: 'Server error retrieving your applications.', error: err.message });
    }
};

exports.getJobTypes = async (req, res) => {
    try {
        const [types] = await db.query('SELECT name FROM job_types ORDER BY name ASC');
        res.json(types.map(t => t.name));
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
};

exports.addJobType = async (req, res) => {
    try {
        if (req.user.role_id !== 1 && req.user.role_id !== 2) {
            return res.status(403).json({ message: 'Admin access required.' });
        }
        const { name } = req.body;
        if (!name) return res.status(400).json({ message: 'Name is required' });
        
        await db.query('INSERT IGNORE INTO job_types (name) VALUES (?)', [name]);
        res.json({ message: 'Job type added successfully' });
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
};

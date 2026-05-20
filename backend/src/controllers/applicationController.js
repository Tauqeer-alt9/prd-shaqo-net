const db = require('../config/db');

// ─── Get all applications for the logged-in user (with job details) ─────
exports.getMyApplications = async (req, res) => {
    try {
        const userId = req.user.id;

        const [applications] = await db.query(`
            SELECT 
                a.id,
                a.job_id,
                a.user_id,
                a.status,
                a.stage,
                a.match_score,
                a.cv_url,
                a.cover_letter,
                a.notes,
                a.recruiter_notes,
                a.interview_date,
                a.interview_type,
                a.salary_expectation,
                a.applied_at,
                a.updated_at,
                j.title AS job_title,
                j.company_name,
                j.location AS job_location,
                j.salary AS job_salary,
                j.type AS job_type,
                j.description AS job_description,
                j.status AS job_status
            FROM applications a
            JOIN jobs j ON a.job_id = j.id
            WHERE a.user_id = ?
            ORDER BY a.applied_at DESC
        `, [userId]);

        res.status(200).json(applications);
    } catch (err) {
        console.error('GetMyApplications Error:', err);
        res.status(500).json({ message: 'Server error retrieving applications.', error: err.message });
    }
};

// ─── Get all applications (admin/staff view) ────────────────────────────
exports.getAllApplications = async (req, res) => {
    try {
        const [applications] = await db.query(`
            SELECT 
                a.*,
                j.title AS job_title,
                j.company_name,
                j.location AS job_location,
                j.salary AS job_salary,
                j.type AS job_type,
                j.description AS job_description,
                u.name AS applicant_name,
                u.email AS applicant_email
            FROM applications a
            JOIN jobs j ON a.job_id = j.id
            JOIN users u ON a.user_id = u.id
            ORDER BY a.applied_at DESC
        `);

        res.status(200).json(applications);
    } catch (err) {
        console.error('GetAllApplications Error:', err);
        res.status(500).json({ message: 'Server error retrieving applications.', error: err.message });
    }
};

// ─── Get single application by ID ───────────────────────────────────────
exports.getApplicationById = async (req, res) => {
    try {
        const { id } = req.params;

        const [applications] = await db.query(`
            SELECT 
                a.*,
                j.title AS job_title,
                j.company_name,
                j.location AS job_location,
                j.salary AS job_salary,
                j.type AS job_type,
                j.description AS job_description,
                u.name AS applicant_name,
                u.email AS applicant_email
            FROM applications a
            JOIN jobs j ON a.job_id = j.id
            JOIN users u ON a.user_id = u.id
            WHERE a.id = ?
        `, [id]);

        if (applications.length === 0) {
            return res.status(404).json({ message: 'Application not found.' });
        }

        res.status(200).json(applications[0]);
    } catch (err) {
        console.error('GetApplicationById Error:', err);
        res.status(500).json({ message: 'Server error retrieving application.', error: err.message });
    }
};

// ─── Apply for a job ────────────────────────────────────────────────────
exports.applyForJob = async (req, res) => {
    try {
        const userId = req.user.id;
        const { job_id, cv_url, cover_letter, salary_expectation } = req.body;

        if (!job_id) {
            return res.status(400).json({ message: 'Job ID is required.' });
        }

        // Check if already applied
        const [existing] = await db.query(
            'SELECT id FROM applications WHERE job_id = ? AND user_id = ?',
            [job_id, userId]
        );
        if (existing.length > 0) {
            return res.status(400).json({ message: 'You have already applied for this job.' });
        }

        // Generate a simulated AI match score (in production this would be a real ML model)
        const matchScore = Math.floor(Math.random() * 30) + 70; // 70-99

        const [result] = await db.query(
            `INSERT INTO applications (job_id, user_id, status, stage, match_score, cv_url, cover_letter, salary_expectation) 
             VALUES (?, ?, 'applied', 'submitted', ?, ?, ?, ?)`,
            [job_id, userId, matchScore, cv_url || null, cover_letter || null, salary_expectation || null]
        );

        res.status(201).json({
            message: 'Application submitted successfully.',
            applicationId: result.insertId,
            match_score: matchScore
        });
    } catch (err) {
        console.error('ApplyForJob Error:', err);
        res.status(500).json({ message: 'Server error submitting application.', error: err.message });
    }
};

// ─── Update application (notes, stage, status, etc.) ────────────────────
exports.updateApplication = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, stage, notes, recruiter_notes, interview_date, interview_type, match_score } = req.body;

        const updates = [];
        const values = [];

        if (status !== undefined) { updates.push('status = ?'); values.push(status); }
        if (stage !== undefined) { updates.push('stage = ?'); values.push(stage); }
        if (notes !== undefined) { updates.push('notes = ?'); values.push(notes); }
        if (recruiter_notes !== undefined) { updates.push('recruiter_notes = ?'); values.push(recruiter_notes); }
        if (interview_date !== undefined) { updates.push('interview_date = ?'); values.push(interview_date); }
        if (interview_type !== undefined) { updates.push('interview_type = ?'); values.push(interview_type); }
        if (match_score !== undefined) { updates.push('match_score = ?'); values.push(match_score); }

        if (updates.length === 0) {
            return res.status(400).json({ message: 'No fields to update.' });
        }

        values.push(id);
        await db.query(`UPDATE applications SET ${updates.join(', ')} WHERE id = ?`, values);

        res.status(200).json({ message: 'Application updated successfully.' });
    } catch (err) {
        console.error('UpdateApplication Error:', err);
        res.status(500).json({ message: 'Server error updating application.', error: err.message });
    }
};

// ─── Withdraw application ───────────────────────────────────────────────
exports.withdrawApplication = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const [result] = await db.query(
            'UPDATE applications SET status = ?, stage = ? WHERE id = ? AND user_id = ?',
            ['withdrawn', 'withdrawn', id, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Application not found or not yours.' });
        }

        res.status(200).json({ message: 'Application withdrawn successfully.' });
    } catch (err) {
        console.error('WithdrawApplication Error:', err);
        res.status(500).json({ message: 'Server error withdrawing application.', error: err.message });
    }
};

// ─── Get application stats for current user ─────────────────────────────
exports.getApplicationStats = async (req, res) => {
    try {
        const userId = req.user.id;

        const [[total]] = await db.query('SELECT COUNT(*) as count FROM applications WHERE user_id = ?', [userId]);
        const [[interviews]] = await db.query("SELECT COUNT(*) as count FROM applications WHERE user_id = ? AND stage IN ('interview_scheduled', 'interview_completed')", [userId]);
        const [[offers]] = await db.query("SELECT COUNT(*) as count FROM applications WHERE user_id = ? AND stage = 'offer'", [userId]);
        const [[rejected]] = await db.query("SELECT COUNT(*) as count FROM applications WHERE user_id = ? AND status = 'rejected'", [userId]);
        const [[avgScore]] = await db.query('SELECT AVG(match_score) as avg FROM applications WHERE user_id = ? AND match_score > 0', [userId]);

        res.status(200).json({
            total: total.count,
            interviews: interviews.count,
            offers: offers.count,
            rejected: rejected.count,
            avg_match_score: Math.round(avgScore.avg || 0)
        });
    } catch (err) {
        console.error('GetApplicationStats Error:', err);
        res.status(500).json({ message: 'Server error retrieving stats.', error: err.message });
    }
};

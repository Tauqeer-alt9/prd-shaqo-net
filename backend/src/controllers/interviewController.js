
const db = require('../config/db');

exports.schedule = async (req, res) => {
    try {
        const recruiterId = req.user.id;
        const { candidate_id, job_id, interview_date, meeting_link, notes } = req.body;
        await db.query('INSERT INTO interviews (recruiter_id, candidate_id, job_id, interview_date, meeting_link, notes) VALUES (?, ?, ?, ?, ?, ?)', 
            [recruiterId, candidate_id, job_id, interview_date, meeting_link, notes]);
            
        // Notify candidate
        await db.query('INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)', 
            [candidate_id, 'Interview Scheduled', `An interview has been scheduled by ${req.user.name}`]);
            
        res.json({message: 'Scheduled'});
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.getInterviews = async (req, res) => {
    try {
        const userId = req.user.id;
        const [ints] = await db.query(`
            SELECT i.*, u.name as candidate_name, j.title as job_title 
            FROM interviews i 
            JOIN users u ON i.candidate_id = u.id 
            JOIN jobs j ON i.job_id = j.id 
            WHERE i.recruiter_id=? OR i.candidate_id=?
            ORDER BY i.interview_date ASC
        `, [userId, userId]);
        res.json(ints);
    } catch(err) { res.status(500).json({error: err.message}); }
};

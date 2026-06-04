import os

CONTROLLER_PATH = '/home/azureuser/project/shaqonet/backend/src/controllers/recruiterController.js'
ROUTES_PATH = '/home/azureuser/project/shaqonet/backend/src/routes/recruiterRoutes.js'

with open(CONTROLLER_PATH, 'a') as f:
    f.write('''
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
            SELECT u.id, u.name, p.skills, p.bio 
            FROM users u 
            LEFT JOIN profiles p ON u.id = p.user_id 
            WHERE u.role_id = 4 OR u.status = 'active' LIMIT 50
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
''')

with open(ROUTES_PATH, 'a') as f:
    f.write('''
router.get('/jobs', auth, recruiterController.getJobs);
router.get('/company', auth, recruiterController.getCompanyProfile);
router.put('/company', auth, recruiterController.updateCompanyProfile);
router.get('/talents', auth, recruiterController.getTalents);
router.post('/saved-candidates', auth, recruiterController.saveCandidate);
''')

print("Endpoints generated.")

const db = require('./src/config/db');
async function test() {
    const req = {
        body: {
            title: "Infra developer",
            job_type: "Engineering & Infra",
            location: "banglore",
            description: "HANDLE OUR INFRA"
        },
        user: { id: 3, role_id: 3, role_name: 'employer' }
    };
    
    let { title, description, company_name, location, salary, type, job_type, salary_min, salary_max } = req.body;
    const userId = req.user ? req.user.id : null;
    const userRoleId = req.user ? parseInt(req.user.role_id, 10) : 4;

    if (!type && job_type) type = job_type;
    
    if (!company_name) {
        const [comps] = await db.query('SELECT name FROM companies WHERE created_by = ?', [userId]);
        if (comps.length > 0) company_name = comps[0].name;
        else {
            const [users] = await db.query('SELECT name FROM users WHERE id = ?', [userId]);
            company_name = users[0]?.name || 'Unknown Company';
        }
    }

    if (!title || !description || !company_name || !location || !type) {
        console.log("FAILED! Missing fields:", { title, description, company_name, location, type, userRoleId });
    } else {
        console.log("SUCCESS! All fields present.", { title, description, company_name, location, type });
    }
    process.exit(0);
}
test();

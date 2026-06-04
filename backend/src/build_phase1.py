import os

FRONTEND_DIR = '/home/azureuser/project/shaqonet/frontend-web'
CONTROLLER_PATH = '/home/azureuser/project/shaqonet/backend/src/controllers/recruiterController.js'
ROUTES_PATH = '/home/azureuser/project/shaqonet/backend/src/routes/recruiterRoutes.js'
SERVER_PATH = '/home/azureuser/project/shaqonet/backend/src/server.js'

# --- 1. BACKEND UPDATES ---

with open(CONTROLLER_PATH, 'a') as f:
    f.write('''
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
            SELECT a.*, u.name, u.email, p.skills, p.bio, p.location, p.avatar_url, j.title as job_title, j.created_by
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
        
        const [apps] = await db.query('SELECT a.id, j.created_by FROM applications a JOIN jobs j ON a.job_id = j.id WHERE a.id = ?', [id]);
        if(apps.length === 0 || apps[0].created_by !== userId) return res.status(403).json({message:'Unauthorized'});
        
        await db.query('UPDATE applications SET status = ? WHERE id = ?', [status, id]);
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
            'INSERT INTO jobs (title, description, company_name, location, salary, type, status, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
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
''')

with open(ROUTES_PATH, 'a') as f:
    f.write('''
router.get('/applications', auth, recruiterController.getApplicationsList);
router.get('/applications/:id', auth, recruiterController.getApplicationById);
router.put('/applications/:id/status', auth, recruiterController.updateApplicationStatus);

router.put('/jobs/:id', auth, recruiterController.updateJob);
router.delete('/jobs/:id', auth, recruiterController.deleteJob);
router.put('/jobs/:id/pause', auth, recruiterController.pauseJob);
router.put('/jobs/:id/reopen', auth, recruiterController.reopenJob);
router.post('/jobs/:id/duplicate', auth, recruiterController.duplicateJob);

router.put('/company/advanced', auth, recruiterController.updateCompanyProfileAdvanced);

// Public route attached to recruiterRoutes for simplicity (usually it'd be public Routes)
router.get('/public-company/:id', recruiterController.getPublicCompany);
''')

# --- 2. FRONTEND GENERATION ---

def read_template():
    with open(os.path.join(FRONTEND_DIR, 'employer-dashboard.html'), 'r') as f:
        return f.read()

def inject_main(template, html):
    import re
    main_pattern = r'<main class="ml-0 lg:mr-80 min-h-screen flex flex-col pt-40 lg:pt-24 px-4 md:px-lg pb-32 gap-lg">.*?</main>'
    new_main = f'<main class="ml-0 min-h-screen flex flex-col pt-40 lg:pt-24 px-4 md:px-lg pb-32 gap-lg">\n{html}\n</main>'
    res = re.sub(main_pattern, new_main, template, flags=re.DOTALL)
    res = re.sub(r'<aside class="hidden lg:flex fixed right-0 top-0 h-full w-80.*?</aside>', '', res, flags=re.DOTALL)
    return res

template = read_template()

# Applications Page
applications_html = '''
<h1 class="font-h1 text-4xl text-primary mb-6">Applications Management</h1>
<div class="flex gap-4 mb-6">
    <select id="filter-status" onchange="loadApps()" class="border-2 border-on-surface p-2 text-sm bg-surface">
        <option value="">All Statuses</option>
        <option value="Applied">New</option>
        <option value="Reviewed">Reviewed</option>
        <option value="Shortlisted">Shortlisted</option>
        <option value="Rejected">Rejected</option>
        <option value="Hired">Hired</option>
    </select>
</div>
<div class="bg-surface-container border-2 border-on-surface p-6 boxy-shadow-sm">
    <table class="w-full text-left border-collapse text-sm">
        <thead>
            <tr class="bg-surface-variant border-b-2 border-on-surface uppercase tracking-wider text-on-surface">
                <th class="p-3">Candidate</th>
                <th class="p-3">Job</th>
                <th class="p-3">Status</th>
                <th class="p-3">Date</th>
                <th class="p-3">Actions</th>
            </tr>
        </thead>
        <tbody id="apps-list">
            <tr><td colspan="5" class="p-4 text-center">Loading...</td></tr>
        </tbody>
    </table>
</div>
<script>
    async function loadApps() {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/recruiter/applications', { headers: { 'Authorization': 'Bearer ' + token } });
        const apps = await res.json();
        const tbody = document.getElementById('apps-list');
        const statusFilter = document.getElementById('filter-status').value;
        
        let filtered = apps;
        if(statusFilter) filtered = apps.filter(a => a.status === statusFilter);
        
        if(!filtered.length) {
            tbody.innerHTML = '<tr><td colspan="5" class="p-4 text-center">No applications found.</td></tr>'; return;
        }
        tbody.innerHTML = filtered.map(a => `
            <tr class="border-b border-on-surface/20">
                <td class="p-3 font-bold">${a.name}</td>
                <td class="p-3">${a.job_title}</td>
                <td class="p-3 uppercase font-black text-[10px]">${a.status || 'New'}</td>
                <td class="p-3">${new Date(a.applied_at).toLocaleDateString()}</td>
                <td class="p-3 flex gap-2">
                    <a href="candidate-profile.html?id=${a.id}" class="px-2 py-1 bg-primary text-white text-xs font-bold uppercase btn-pop boxy-shadow-sm">View</a>
                    <button onclick="setStatus(${a.id}, 'Shortlisted')" class="px-2 py-1 bg-secondary text-on-secondary text-xs font-bold uppercase btn-pop boxy-shadow-sm">Shortlist</button>
                    <button onclick="setStatus(${a.id}, 'Rejected')" class="px-2 py-1 bg-surface-variant border-2 border-on-surface text-xs font-bold uppercase btn-pop boxy-shadow-sm">Reject</button>
                </td>
            </tr>
        `).join('');
    }
    async function setStatus(id, status) {
        const token = localStorage.getItem('token');
        await fetch(`/api/recruiter/applications/${id}/status`, {
            method: 'PUT', headers: { 'Authorization': 'Bearer '+token, 'Content-Type': 'application/json' },
            body: JSON.stringify({status})
        });
        loadApps();
    }
    document.addEventListener('DOMContentLoaded', loadApps);
</script>
'''
with open(os.path.join(FRONTEND_DIR, 'applications.html'), 'w') as f:
    f.write(inject_main(template, applications_html))


# Manage Jobs Advanced
manage_jobs_html = '''
<h1 class="font-h1 text-4xl text-primary mb-6">Manage Jobs</h1>
<div class="bg-surface-container-lowest border-2 border-on-surface p-6 boxy-shadow-sm">
    <table class="w-full text-left border-collapse text-sm">
        <thead>
            <tr class="bg-surface-variant border-b-2 border-on-surface font-black uppercase tracking-wider text-on-surface">
                <th class="p-3">Job Title</th>
                <th class="p-3">Status</th>
                <th class="p-3">Posted Date</th>
                <th class="p-3">Expiry</th>
                <th class="p-3">Actions</th>
            </tr>
        </thead>
        <tbody id="manage-jobs-list">
            <tr><td colspan="5" class="p-4 text-center">Loading jobs...</td></tr>
        </tbody>
    </table>
</div>
<script>
    async function loadMyJobs() {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/recruiter/jobs', { headers: { 'Authorization': 'Bearer ' + token } });
        const jobs = await res.json();
        const tbody = document.getElementById('manage-jobs-list');
        if (!jobs.length) {
            tbody.innerHTML = '<tr><td colspan="5" class="p-4 text-center">No jobs found.</td></tr>';
            return;
        }
        tbody.innerHTML = jobs.map(j => `
            <tr class="border-b border-on-surface/20">
                <td class="p-3 font-bold">${j.title}</td>
                <td class="p-3 uppercase text-[10px] font-black tracking-widest">${j.status}</td>
                <td class="p-3 text-xs">${new Date(j.created_at).toLocaleDateString()}</td>
                <td class="p-3 text-xs">${j.deadline ? new Date(j.deadline).toLocaleDateString() : 'N/A'}</td>
                <td class="p-3 flex gap-2">
                    ${j.status === 'paused' ? 
                        `<button onclick="actionJob(${j.id}, 'reopen')" class="px-2 py-1 bg-secondary text-xs uppercase font-bold text-on-secondary border-2 border-on-surface boxy-shadow-sm btn-pop">Reopen</button>` :
                        `<button onclick="actionJob(${j.id}, 'pause')" class="px-2 py-1 bg-surface-variant text-xs uppercase font-bold border-2 border-on-surface boxy-shadow-sm btn-pop">Pause</button>`
                    }
                    <button onclick="actionJob(${j.id}, 'duplicate')" class="px-2 py-1 bg-tertiary text-xs uppercase font-bold text-on-tertiary border-2 border-on-surface boxy-shadow-sm btn-pop">Duplicate</button>
                    <button onclick="deleteJob(${j.id})" class="px-2 py-1 bg-red-500 text-white text-xs uppercase font-bold border-2 border-on-surface boxy-shadow-sm btn-pop">Delete</button>
                </td>
            </tr>
        `).join('');
    }
    async function actionJob(id, action) {
        const token = localStorage.getItem('token');
        await fetch(`/api/recruiter/jobs/${id}/${action}`, { method: action==='duplicate'?'POST':'PUT', headers: { 'Authorization': 'Bearer '+token } });
        loadMyJobs();
    }
    async function deleteJob(id) {
        if(!confirm('Delete job?')) return;
        const token = localStorage.getItem('token');
        await fetch(`/api/recruiter/jobs/${id}`, { method: 'DELETE', headers: { 'Authorization': 'Bearer '+token } });
        loadMyJobs();
    }
    document.addEventListener('DOMContentLoaded', loadMyJobs);
</script>
'''
with open(os.path.join(FRONTEND_DIR, 'manage-jobs.html'), 'w') as f:
    f.write(inject_main(template, manage_jobs_html))


# Company Profile
company_profile_html = '''
<h1 class="font-h1 text-4xl text-primary mb-6">Company Profile</h1>
<div class="bg-surface-container-lowest border-2 border-on-surface p-6 boxy-shadow-sm max-w-3xl">
    <form id="company-profile-form" class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="md:col-span-2">
            <label class="block text-xs font-black uppercase tracking-widest">Company Name</label>
            <input type="text" id="cp-name" class="w-full border-2 border-on-surface p-2 text-sm bg-surface">
        </div>
        <div>
            <label class="block text-xs font-black uppercase tracking-widest">Logo URL</label>
            <input type="text" id="cp-logo" placeholder="https://..." class="w-full border-2 border-on-surface p-2 text-sm bg-surface">
        </div>
        <div>
            <label class="block text-xs font-black uppercase tracking-widest">Cover Image URL</label>
            <input type="text" id="cp-cover" placeholder="https://..." class="w-full border-2 border-on-surface p-2 text-sm bg-surface">
        </div>
        <div>
            <label class="block text-xs font-black uppercase tracking-widest">Industry</label>
            <input type="text" id="cp-industry" class="w-full border-2 border-on-surface p-2 text-sm bg-surface">
        </div>
        <div>
            <label class="block text-xs font-black uppercase tracking-widest">Website</label>
            <input type="text" id="cp-website" class="w-full border-2 border-on-surface p-2 text-sm bg-surface">
        </div>
        <div>
            <label class="block text-xs font-black uppercase tracking-widest">Email</label>
            <input type="email" id="cp-email" class="w-full border-2 border-on-surface p-2 text-sm bg-surface">
        </div>
        <div>
            <label class="block text-xs font-black uppercase tracking-widest">Phone</label>
            <input type="text" id="cp-phone" class="w-full border-2 border-on-surface p-2 text-sm bg-surface">
        </div>
        <div>
            <label class="block text-xs font-black uppercase tracking-widest">Company Size</label>
            <input type="text" id="cp-size" placeholder="e.g. 50-200" class="w-full border-2 border-on-surface p-2 text-sm bg-surface">
        </div>
        <div>
            <label class="block text-xs font-black uppercase tracking-widest">Founded Year</label>
            <input type="number" id="cp-year" class="w-full border-2 border-on-surface p-2 text-sm bg-surface">
        </div>
        <div class="md:col-span-2">
            <label class="block text-xs font-black uppercase tracking-widest">Address</label>
            <input type="text" id="cp-address" class="w-full border-2 border-on-surface p-2 text-sm bg-surface">
        </div>
        <div class="md:col-span-2">
            <label class="block text-xs font-black uppercase tracking-widest">About Company</label>
            <textarea id="cp-about" rows="4" class="w-full border-2 border-on-surface p-2 text-sm bg-surface"></textarea>
        </div>

        <button type="submit" class="md:col-span-2 w-full bg-primary text-white py-3 font-black uppercase tracking-widest border-2 border-on-surface btn-pop boxy-shadow-sm">Save Profile</button>
    </form>
</div>
<script>
    document.addEventListener('DOMContentLoaded', async () => {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/recruiter/company', { headers: { 'Authorization': 'Bearer ' + token } });
        if (res.ok) {
            const data = await res.json();
            if (data.company) {
                document.getElementById('cp-name').value = data.company.name || '';
                document.getElementById('cp-industry').value = data.company.industry || '';
                document.getElementById('cp-about').value = data.company.description || '';
                document.getElementById('cp-logo').value = data.company.logo || '';
                document.getElementById('cp-cover').value = data.company.cover_image || '';
                document.getElementById('cp-email').value = data.company.email || '';
                document.getElementById('cp-phone').value = data.company.phone || '';
                document.getElementById('cp-website').value = data.company.website || '';
                document.getElementById('cp-size').value = data.company.company_size || '';
                document.getElementById('cp-year').value = data.company.founded_year || '';
                document.getElementById('cp-address').value = data.company.address || '';
            }
        }
    });

    document.getElementById('company-profile-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
            name: document.getElementById('cp-name').value,
            industry: document.getElementById('cp-industry').value,
            description: document.getElementById('cp-about').value,
            logo: document.getElementById('cp-logo').value,
            cover_image: document.getElementById('cp-cover').value,
            email: document.getElementById('cp-email').value,
            phone: document.getElementById('cp-phone').value,
            website: document.getElementById('cp-website').value,
            company_size: document.getElementById('cp-size').value,
            founded_year: document.getElementById('cp-year').value,
            address: document.getElementById('cp-address').value,
        };
        const token = localStorage.getItem('token');
        const res = await fetch('/api/recruiter/company/advanced', {
            method: 'PUT',
            headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (res.ok) alert('Company Profile Saved!');
        else alert('Error saving profile');
    });
</script>
'''
with open(os.path.join(FRONTEND_DIR, 'company-profile.html'), 'w') as f:
    f.write(inject_main(template, company_profile_html))


# Public Company Page
public_company_html = '''
<div id="company-container">
    <div class="h-48 bg-surface-variant border-2 border-on-surface boxy-shadow-sm mb-16 relative w-full" id="pc-cover">
        <img id="pc-logo" src="assets/img/profile_icon.jpg" class="w-32 h-32 absolute -bottom-16 left-8 border-4 border-on-surface bg-white boxy-shadow-sm">
    </div>
    <div class="px-8 mt-10">
        <h1 id="pc-name" class="font-h1 text-5xl text-primary font-black uppercase">Company Name</h1>
        <p id="pc-meta" class="text-on-surface-variant font-bold tracking-widest text-sm uppercase mt-2"></p>
        <div class="mt-6 bg-surface-container-lowest border-2 border-on-surface p-6 boxy-shadow-sm max-w-4xl">
            <h3 class="font-bold text-xl uppercase mb-2">About Us</h3>
            <p id="pc-about" class="text-sm font-medium leading-relaxed">Loading...</p>
        </div>
        <h2 class="font-h2 text-3xl mt-12 mb-6">Active Roles</h2>
        <div id="pc-jobs" class="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl"></div>
    </div>
</div>
<script>
    document.addEventListener('DOMContentLoaded', async () => {
        const params = new URLSearchParams(window.location.search);
        const cid = params.get('id');
        if(!cid) return;
        const res = await fetch(`/api/recruiter/public-company/${cid}`);
        const data = await res.json();
        
        if(data.cover_image) document.getElementById('pc-cover').style.backgroundImage = `url(${data.cover_image})`;
        if(data.logo) document.getElementById('pc-logo').src = data.logo;
        document.getElementById('pc-name').innerText = data.name;
        document.getElementById('pc-meta').innerText = `${data.industry || 'Tech'} • ${data.company_size || ''} Employees • Founded ${data.founded_year || ''} • ${data.location || ''} • ${data.website || ''}`;
        document.getElementById('pc-about').innerText = data.description || 'No description available.';
        
        if(data.active_jobs && data.active_jobs.length) {
            document.getElementById('pc-jobs').innerHTML = data.active_jobs.map(j => `
                <div class="bg-white border-2 border-on-surface p-4 boxy-shadow-sm">
                    <h4 class="font-bold text-primary text-lg">${j.title}</h4>
                    <p class="text-xs uppercase font-bold text-on-surface-variant">${j.location} • ${j.type}</p>
                    <a href="job-detail.html?id=${j.id}" class="mt-3 inline-block px-3 py-1 bg-primary text-white text-[10px] font-black uppercase btn-pop">View Role</a>
                </div>
            `).join('');
        } else {
            document.getElementById('pc-jobs').innerHTML = '<p>No active roles currently.</p>';
        }
    });
</script>
'''
with open(os.path.join(FRONTEND_DIR, 'public-company.html'), 'w') as f:
    # Use empty sidebar for public page
    t = template.replace('<nav class="hidden xl:flex items-center gap-1 mx-auto overflow-x-auto">', '<nav class="hidden xl:flex items-center gap-1 mx-auto">')
    # strip all links
    import re
    t = re.sub(r'<a class="flex items-center gap-2 px-3 py-2.*?</a>', '', t, flags=re.DOTALL)
    f.write(inject_main(t, public_company_html))


# Candidate Profile Page (recruiter view)
candidate_profile_html = '''
<header class="mb-8">
    <a href="applications.html" class="px-4 py-2 bg-surface-variant border-2 border-on-surface text-xs font-bold uppercase btn-pop boxy-shadow-sm inline-block">< Back to Applications</a>
</header>
<div class="grid grid-cols-1 md:grid-cols-3 gap-6">
    <div class="md:col-span-1 bg-surface-container-lowest border-2 border-on-surface p-6 boxy-shadow-sm">
        <img id="cand-avatar" src="assets/img/profile_icon.jpg" class="w-32 h-32 mb-4 border-2 border-on-surface">
        <h1 id="cand-name" class="font-h2 text-2xl text-primary font-black uppercase">Name</h1>
        <p id="cand-email" class="text-sm font-bold text-on-surface-variant mb-6">Email</p>
        
        <h4 class="font-bold uppercase text-xs tracking-widest mb-2 border-b-2 border-on-surface pb-1">Skills</h4>
        <p id="cand-skills" class="text-sm mb-6">N/A</p>
        
        <h4 class="font-bold uppercase text-xs tracking-widest mb-2 border-b-2 border-on-surface pb-1">Location</h4>
        <p id="cand-location" class="text-sm mb-6">N/A</p>

        <h4 class="font-bold uppercase text-xs tracking-widest mb-2 border-b-2 border-on-surface pb-1">Resume</h4>
        <a id="cand-cv" href="#" target="_blank" class="px-3 py-2 bg-primary text-white text-[10px] font-black uppercase btn-pop boxy-shadow-sm block text-center">Download CV</a>
    </div>
    
    <div class="md:col-span-2">
        <div class="bg-surface-container border-2 border-on-surface p-6 boxy-shadow-sm mb-6 flex gap-4">
            <button onclick="setStatus('Shortlisted')" class="px-4 py-2 bg-secondary text-on-secondary text-xs font-bold uppercase btn-pop boxy-shadow-sm">Shortlist</button>
            <button onclick="setStatus('Rejected')" class="px-4 py-2 bg-surface-variant border-2 border-on-surface text-xs font-bold uppercase btn-pop boxy-shadow-sm">Reject</button>
            <button onclick="setStatus('Hired')" class="px-4 py-2 bg-primary text-on-primary text-xs font-bold uppercase btn-pop boxy-shadow-sm">Mark Hired</button>
            <button class="px-4 py-2 bg-tertiary text-on-tertiary text-xs font-bold uppercase btn-pop boxy-shadow-sm ml-auto">Message</button>
        </div>
        
        <div class="bg-surface-container-lowest border-2 border-on-surface p-6 boxy-shadow-sm">
            <h3 class="font-bold text-xl uppercase mb-4">Professional Bio</h3>
            <p id="cand-bio" class="text-sm font-medium leading-relaxed">N/A</p>
            
            <h3 class="font-bold text-xl uppercase mb-4 mt-8">Application Info</h3>
            <p id="cand-job" class="text-sm font-bold">Job: <span class="font-normal" id="cand-job-title"></span></p>
            <p id="cand-status" class="text-sm font-bold">Status: <span class="font-normal" id="cand-status-text"></span></p>
            <p id="cand-date" class="text-sm font-bold">Applied: <span class="font-normal" id="cand-applied-date"></span></p>
        </div>
    </div>
</div>
<script>
    let appId = new URLSearchParams(window.location.search).get('id');
    
    document.addEventListener('DOMContentLoaded', async () => {
        if(!appId) return;
        const token = localStorage.getItem('token');
        const res = await fetch(`/api/recruiter/applications/${appId}`, { headers: { 'Authorization': 'Bearer ' + token } });
        if(!res.ok) { alert('Unauthorized or application not found'); return; }
        const data = await res.json();
        
        document.getElementById('cand-name').innerText = data.name;
        document.getElementById('cand-email').innerText = data.email;
        if(data.avatar_url) document.getElementById('cand-avatar').src = data.avatar_url;
        document.getElementById('cand-skills').innerText = data.skills || 'No skills listed.';
        document.getElementById('cand-location').innerText = data.location || 'Not specified.';
        document.getElementById('cand-bio').innerText = data.bio || 'No bio available.';
        document.getElementById('cand-job-title').innerText = data.job_title;
        document.getElementById('cand-status-text').innerText = data.status || 'New';
        document.getElementById('cand-applied-date').innerText = new Date(data.applied_at).toLocaleDateString();
        if(data.cv_url) document.getElementById('cand-cv').href = data.cv_url;
        else document.getElementById('cand-cv').style.display = 'none';
    });

    async function setStatus(status) {
        const token = localStorage.getItem('token');
        await fetch(`/api/recruiter/applications/${appId}/status`, {
            method: 'PUT', headers: { 'Authorization': 'Bearer '+token, 'Content-Type': 'application/json' },
            body: JSON.stringify({status})
        });
        alert(`Candidate marked as ${status}`);
        window.location.reload();
    }
</script>
'''
with open(os.path.join(FRONTEND_DIR, 'candidate-profile.html'), 'w') as f:
    f.write(inject_main(template, candidate_profile_html))

print("Phase 1 HTML generation and backend configuration complete.")

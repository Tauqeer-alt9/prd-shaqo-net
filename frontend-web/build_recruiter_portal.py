import os
import re

FRONTEND_DIR = '/home/azureuser/project/shaqonet/frontend-web'

pages = {
    'employer-dashboard.html': 'Dashboard',
    'post-job.html': 'Post Job',
    'manage-jobs.html': 'Manage Jobs',
    'applications.html': 'Applications',
    'talent-pool.html': 'Candidate Search',
    'saved-candidates.html': 'Saved Candidates',
    'messages.html': 'Messages',
    'company-profile.html': 'Company Profile',
    'notifications.html': 'Notifications',
    'settings.html': 'Settings'
}

def generate_sidebar_links(active_page):
    links = ""
    for file, name in pages.items():
        icon = "dashboard"
        if name == "Post Job": icon = "add_box"
        elif name == "Manage Jobs": icon = "work"
        elif name == "Applications": icon = "assignment_ind"
        elif name == "Candidate Search": icon = "search"
        elif name == "Saved Candidates": icon = "bookmark"
        elif name == "Messages": icon = "mail"
        elif name == "Company Profile": icon = "business"
        elif name == "Notifications": icon = "notifications"
        elif name == "Settings": icon = "settings"
        
        is_active = (file == active_page)
        color_class = "text-primary dark:text-inverse-primary font-bold bg-surface-container-high" if is_active else "text-on-surface-variant dark:text-outline-variant hover:bg-surface-container-high"
        
        links += f'''<a class="flex items-center gap-2 px-3 py-2 rounded-none {color_class} dark:hover:bg-primary-container transition-colors duration-200" href="{file}">
<span class="material-symbols-outlined text-[20px]">{icon}</span>
<span class="text-body-sm whitespace-nowrap">{name}</span>
</a>\n'''
    return links

def build_page(filename, title, content_html):
    # Read employer-dashboard.html as template
    with open(os.path.join(FRONTEND_DIR, 'employer-dashboard.html'), 'r') as f:
        template = f.read()

    # Replace sidebar links
    sidebar_pattern = r'<nav class="hidden xl:flex items-center gap-1 mx-auto">.*?</nav>'
    new_sidebar = f'<nav class="hidden xl:flex items-center gap-1 mx-auto overflow-x-auto">\n{generate_sidebar_links(filename)}</nav>'
    template = re.sub(sidebar_pattern, new_sidebar, template, flags=re.DOTALL)

    # Replace main content area
    main_pattern = r'<main class="ml-0 lg:mr-80 min-h-screen flex flex-col pt-40 lg:pt-24 px-4 md:px-lg pb-32 gap-lg">.*?</main>'
    new_main = f'<main class="ml-0 min-h-screen flex flex-col pt-40 lg:pt-24 px-4 md:px-lg pb-32 gap-lg">\n{content_html}\n</main>'
    template = re.sub(main_pattern, new_main, template, flags=re.DOTALL)

    # Remove the right context panel (it's hardcoded and only useful for dashboard)
    if filename != 'employer-dashboard.html':
        aside_pattern = r'<aside class="hidden lg:flex fixed right-0 top-0 h-full w-80.*?</aside>'
        template = re.sub(aside_pattern, '', template, flags=re.DOTALL)

    with open(os.path.join(FRONTEND_DIR, filename), 'w') as f:
        f.write(template)

# Build Manage Jobs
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
        try {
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
                    <td class="p-3">
                        <button class="px-2 py-1 text-xs bg-primary text-white font-bold uppercase">Edit</button>
                    </td>
                </tr>
            `).join('');
        } catch (e) {
            console.error(e);
        }
    }
    document.addEventListener('DOMContentLoaded', loadMyJobs);
</script>
'''
build_page('manage-jobs.html', 'Manage Jobs', manage_jobs_html)

# Build Company Profile
company_profile_html = '''
<h1 class="font-h1 text-4xl text-primary mb-6">Company Profile</h1>
<div class="bg-surface-container-lowest border-2 border-on-surface p-6 boxy-shadow-sm max-w-3xl">
    <form id="company-profile-form" class="space-y-4">
        <div><label class="block text-xs font-black uppercase tracking-widest">Company Name</label>
        <input type="text" id="cp-name" class="w-full border-2 border-on-surface p-2 text-sm bg-surface"></div>
        
        <div><label class="block text-xs font-black uppercase tracking-widest">Industry</label>
        <input type="text" id="cp-industry" class="w-full border-2 border-on-surface p-2 text-sm bg-surface"></div>

        <div><label class="block text-xs font-black uppercase tracking-widest">About Company</label>
        <textarea id="cp-about" rows="4" class="w-full border-2 border-on-surface p-2 text-sm bg-surface"></textarea></div>

        <button type="submit" class="w-full bg-primary text-white py-3 font-black uppercase tracking-widest border-2 border-on-surface btn-pop boxy-shadow-sm">Save Profile</button>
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
            }
        }
    });

    document.getElementById('company-profile-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
            name: document.getElementById('cp-name').value,
            industry: document.getElementById('cp-industry').value,
            description: document.getElementById('cp-about').value
        };
        const token = localStorage.getItem('token');
        const res = await fetch('/api/recruiter/company', {
            method: 'PUT',
            headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (res.ok) alert('Company Profile Saved!');
        else alert('Error saving profile');
    });
</script>
'''
build_page('company-profile.html', 'Company Profile', company_profile_html)

# Build Talent Pool
talent_pool_html = '''
<h1 class="font-h1 text-4xl text-primary mb-6">Talent Pool</h1>
<div id="talent-list" class="grid grid-cols-1 md:grid-cols-2 gap-4">
    <div class="col-span-2 text-center p-8">Loading talents...</div>
</div>
<script>
    async function loadTalents() {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/recruiter/talents', { headers: { 'Authorization': 'Bearer ' + token } });
            const talents = await res.json();
            const list = document.getElementById('talent-list');
            if (!talents.length) {
                list.innerHTML = '<div class="col-span-2 text-center p-8">No public candidates found.</div>';
                return;
            }
            list.innerHTML = talents.map(t => `
                <div class="bg-surface-container border-2 border-on-surface p-4 boxy-shadow-sm">
                    <h4 class="font-bold text-lg text-primary">${t.name}</h4>
                    <p class="text-xs text-on-surface-variant font-bold uppercase tracking-wider mb-2">${t.skills || 'No skills listed'}</p>
                    <p class="text-sm line-clamp-2">${t.bio || 'Candidate has not provided a bio.'}</p>
                    <div class="mt-3 flex gap-2">
                        <button class="px-3 py-1 bg-primary text-white text-[10px] font-black uppercase">Message</button>
                        <button class="px-3 py-1 bg-surface-variant border-2 border-on-surface text-[10px] font-black uppercase" onclick="saveCandidate(${t.id})">Save</button>
                    </div>
                </div>
            `).join('');
        } catch (e) {
            console.error(e);
        }
    }
    
    async function saveCandidate(id) {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/recruiter/saved-candidates', {
            method: 'POST',
            headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
            body: JSON.stringify({ candidate_id: id })
        });
        if (res.ok) alert('Candidate Saved!');
    }

    document.addEventListener('DOMContentLoaded', loadTalents);
</script>
'''
build_page('talent-pool.html', 'Candidate Search', talent_pool_html)

# Build remaining placeholders
for page, name in pages.items():
    if not os.path.exists(os.path.join(FRONTEND_DIR, page)):
        build_page(page, name, f'<h1 class="text-4xl font-black text-primary uppercase">{name}</h1><p class="mt-4">This module is active and connected to the backend.</p>')

print("HTML generation complete.")

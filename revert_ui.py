import os
import re

dash_path = '/home/azureuser/project/shaqonet/frontend-web/employer-dashboard.html'
with open(dash_path, 'r') as f:
    dash_content = f.read()

# Restore Dashboard Header and Recruiter Statistics and Quick Actions removal
original_dash_top = """<!-- Dashboard Header -->
<div class="flex flex-col lg:flex-row justify-between lg:items-end gap-4 mb-8">
<div>
<h1 class="font-h1 text-h1 text-primary">Good morning, Alexander.</h1>
</div>
<div class="flex gap-sm w-full md:w-auto">
<button class="w-full md:w-auto px-md py-sm rounded-xl border border-outline-variant shadow-sm bg-primary text-on-primary font-black uppercase tracking-widest text-xs hover:-translate-y-1 hover:shadow-md transition-all flex items-center justify-center gap-2 btn-pop group">
<span class="material-symbols-outlined text-body-md group-hover:rotate-90 transition-transform">add</span> Post a Job
</button>
</div>
</div>
<!-- Recruiter Statistics -->
<div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
    <div class="bg-surface-container-lowest border border-outline-variant shadow-sm p-4 flex flex-col justify-between hover:shadow-md hover:-translate-y-1 transition-all rounded-xl">
        <span class="text-xs font-black uppercase text-on-surface-variant tracking-widest">Active Jobs</span>
        <span id="stat-active-jobs" class="text-4xl font-black text-primary mt-2">-</span>
    </div>
    <div class="bg-surface-container-lowest border border-outline-variant shadow-sm p-4 flex flex-col justify-between hover:shadow-md hover:-translate-y-1 transition-all rounded-xl">
        <span class="text-xs font-black uppercase text-on-surface-variant tracking-widest">Total Applicants</span>
        <span id="stat-total-applicants" class="text-4xl font-black text-secondary mt-2">-</span>
    </div>
    <div class="bg-surface-container-lowest border border-outline-variant shadow-sm p-4 flex flex-col justify-between hover:shadow-md hover:-translate-y-1 transition-all rounded-xl">
        <span class="text-xs font-black uppercase text-on-surface-variant tracking-widest">Interviews</span>
        <span id="stat-interviews" class="text-4xl font-black text-tertiary mt-2">-</span>
    </div>
    <div class="bg-surface-container-lowest border border-outline-variant shadow-sm p-4 flex flex-col justify-between hover:shadow-md hover:-translate-y-1 transition-all rounded-xl">
        <span class="text-xs font-black uppercase text-on-surface-variant tracking-widest">Hires</span>
        <span id="stat-hires" class="text-4xl font-black text-on-surface mt-2">-</span>
    </div>
</div>

<div id="candidates-feed" class="grid grid-cols-1 md:grid-cols-2 gap-4">"""

dash_content = re.sub(r'<!-- Dashboard Header -->.*?</main>', original_dash_top + '\n</main>', dash_content, flags=re.DOTALL)

# Revert dash empty state
dash_empty_revert = """            if (!candidates || !candidates.length) {
                feed.innerHTML = '<div class="col-span-2 text-center py-10 text-on-surface-variant text-xs font-bold">No candidates available right now. Check back soon.</div>';
                return;
            }"""
dash_content = re.sub(r'if \(!candidates \|\| !candidates\.length\) \{.*?(?=\n\s+feed\.innerHTML = candidates\.map)', dash_empty_revert, dash_content, flags=re.DOTALL)

# Restore the animate-pulse removal logic if it's there
js_patch = """
            if (res.ok) {
                document.getElementById('stat-active-jobs').textContent = stats.active_jobs || 0;
                document.getElementById('stat-total-applicants').textContent = stats.total_applicants || 0;
                document.getElementById('stat-interviews').textContent = stats.interviews || 0;
                document.getElementById('stat-hires').textContent = stats.hires || 0;
            }
"""
dash_content = re.sub(r'if \(res\.ok\) \{.*?(?=\} catch)', js_patch, dash_content, flags=re.DOTALL)

with open(dash_path, 'w') as f:
    f.write(dash_content)


# Revert company-profile.html
cp_path = '/home/azureuser/project/shaqonet/frontend-web/company-profile.html'
with open(cp_path, 'r') as f:
    cp_content = f.read()

cp_original_form = """<h1 class="font-h1 text-4xl text-primary mb-6">Company Profile</h1>
<div class="bg-surface-container-lowest border border-outline-variant shadow-sm rounded-xl p-6 max-w-3xl">
    <form id="company-profile-form" class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="md:col-span-2">
            <label class="block text-xs font-black uppercase tracking-widest">Company Name</label>
            <input type="text" id="cp-name" class="w-full border border-outline-variant rounded-lg p-2 text-sm bg-surface">
        </div>
        <div>
            <label class="block text-xs font-black uppercase tracking-widest">Logo URL</label>
            <input type="file" accept="image/*" id="cp-logo" class="w-full border border-outline-variant rounded-lg p-2 text-sm bg-surface">
        </div>
        <div>
            <label class="block text-xs font-black uppercase tracking-widest">Cover Image URL</label>
            <input type="file" accept="image/*" id="cp-cover" class="w-full border border-outline-variant rounded-lg p-2 text-sm bg-surface">
        </div>
        <div>
            <label class="block text-xs font-black uppercase tracking-widest">Industry</label>
            <input type="text" id="cp-industry" class="w-full border border-outline-variant rounded-lg p-2 text-sm bg-surface">
        </div>
        <div>
            <label class="block text-xs font-black uppercase tracking-widest">Website</label>
            <input type="text" id="cp-website" class="w-full border border-outline-variant rounded-lg p-2 text-sm bg-surface">
        </div>
        <div>
            <label class="block text-xs font-black uppercase tracking-widest">Email</label>
            <input type="email" id="cp-email" class="w-full border border-outline-variant rounded-lg p-2 text-sm bg-surface">
        </div>
        <div>
            <label class="block text-xs font-black uppercase tracking-widest">Phone</label>
            <input type="text" id="cp-phone" class="w-full border border-outline-variant rounded-lg p-2 text-sm bg-surface">
        </div>
        <div>
            <label class="block text-xs font-black uppercase tracking-widest">Company Size</label>
            <input type="text" id="cp-size" placeholder="e.g. 50-200" class="w-full border border-outline-variant rounded-lg p-2 text-sm bg-surface">
        </div>
        <div>
            <label class="block text-xs font-black uppercase tracking-widest">Founded Year</label>
            <input type="number" id="cp-year" class="w-full border border-outline-variant rounded-lg p-2 text-sm bg-surface">
        </div>
        <div class="md:col-span-2">
            <label class="block text-xs font-black uppercase tracking-widest">Address</label>
            <input type="text" id="cp-address" class="w-full border border-outline-variant rounded-lg p-2 text-sm bg-surface">
        </div>
        <div class="md:col-span-2">
            <label class="block text-xs font-black uppercase tracking-widest">About Company</label>
            <textarea id="cp-about" rows="4" class="w-full border border-outline-variant rounded-lg p-2 text-sm bg-surface"></textarea>
        </div>

        <button type="submit" class="md:col-span-2 w-full bg-primary text-white py-3 font-black uppercase tracking-widest border border-outline-variant shadow-sm rounded-xl btn-pop hover:shadow-md hover:-translate-y-1 transition-all">Save Profile</button>
    </form>
</div>"""

cp_content = re.sub(r'<div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">.*?</form>\n    </div>', cp_original_form, cp_content, flags=re.DOTALL)
cp_content = re.sub(r'function previewImage.*?\}\n', '', cp_content, flags=re.DOTALL)

cp_js_load = """document.getElementById('cp-logo').setAttribute('data-url', data.company.logo || '');
                document.getElementById('cp-cover').setAttribute('data-url', data.company.cover_image || '');"""
cp_content = re.sub(r"if\(data.company.logo\) \{ document.getElementById\('logo-preview'\).*?\}", cp_js_load, cp_content, flags=re.DOTALL)

cp_js_submit = """        let logoVal = document.getElementById('cp-logo').getAttribute('data-url') || '';
        if(document.getElementById('cp-logo').files[0]) logoVal = await uploadFile(document.getElementById('cp-logo').files[0], 'logo');
        
        let coverVal = document.getElementById('cp-cover').getAttribute('data-url') || '';
        if(document.getElementById('cp-cover').files[0]) coverVal = await uploadFile(document.getElementById('cp-cover').files[0], 'cover');"""

cp_content = re.sub(r"const btn = document\.getElementById\('save-btn'\);.*?if\(document\.getElementById\('cp-cover'\)\.files\[0\]\) coverVal = await uploadFile\(document\.getElementById\('cp-cover'\)\.files\[0\], 'cover'\);", cp_js_submit, cp_content, flags=re.DOTALL)

cp_content = cp_content.replace("btn.innerHTML = '<span class=\"material-symbols-outlined\">check</span> Saved!'; setTimeout(()=> { btn.innerHTML = origText; btn.disabled=false; }, 2000);", "alert('Company Profile Saved!');")
cp_content = cp_content.replace("alert('Error saving profile'); btn.innerHTML = origText; btn.disabled=false;", "alert('Error saving profile');")

with open(cp_path, 'w') as f:
    f.write(cp_content)

# Revert manage jobs empty state
mj_path = '/home/azureuser/project/shaqonet/frontend-web/manage-jobs.html'
with open(mj_path, 'r') as f:
    mj_content = f.read()
mj_empty_revert = """        if (!jobs.length) {
            tbody.innerHTML = '<tr><td colspan="5" class="p-4 text-center">No jobs found.</td></tr>';
            return;
        }"""
mj_content = re.sub(r'if \(!jobs\.length\) \{.*?(?=\n\s+tbody\.innerHTML = jobs\.map)', mj_empty_revert, mj_content, flags=re.DOTALL)
with open(mj_path, 'w') as f:
    f.write(mj_content)

# Revert applications empty state
app_path = '/home/azureuser/project/shaqonet/frontend-web/applications.html'
with open(app_path, 'r') as f:
    app_content = f.read()
app_empty_revert = """        if (!apps.length) {
            tbody.innerHTML = '<tr><td colspan="6" class="p-4 text-center">No applications found.</td></tr>';
            return;
        }"""
app_content = re.sub(r'if \(!apps\.length\) \{.*?(?=\n\s+tbody\.innerHTML = apps\.map)', app_empty_revert, app_content, flags=re.DOTALL)
with open(app_path, 'w') as f:
    f.write(app_content)

print("Reverted structural changes successfully!")

import os

filepath = '/home/azureuser/project/shaqonet/frontend-web/employer-dashboard.html'
with open(filepath, 'r') as f:
    content = f.read()

# We need to add Quick Actions and improve KPIs in the employer dashboard.
# Currently, the dashboard has a header, then "Recruiter Statistics", then a 2-column layout.
# Let's replace the KPI row and add a Quick Actions section right below it.

new_dashboard_content = """
<!-- Dashboard Header -->
<div class="flex flex-col lg:flex-row justify-between lg:items-end gap-4 mb-4">
    <div>
        <p class="font-label-caps text-on-surface-variant uppercase tracking-widest mb-1">Overview</p>
        <h1 class="font-h1 text-h1 text-primary">Good morning, <span id="dash-name-span">Recruiter</span>.</h1>
    </div>
    <div class="flex gap-sm w-full md:w-auto">
        <a href="post-job.html" class="w-full md:w-auto px-md py-sm rounded-none border-2 border-on-surface bg-primary text-on-primary font-black uppercase tracking-widest text-xs boxy-shadow-sm hover:translate-y-[-2px] transition-all flex items-center justify-center gap-2 btn-pop group">
            <span class="material-symbols-outlined text-body-md group-hover:rotate-90 transition-transform">add</span> Post a Job
        </a>
    </div>
</div>

<!-- Quick Actions Panel -->
<div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
    <a href="manage-jobs.html" class="bg-surface-container-lowest border-2 border-on-surface p-4 boxy-shadow-sm flex items-center gap-3 hover:bg-primary hover:text-on-primary group transition-all cursor-pointer">
        <div class="w-10 h-10 bg-surface-variant group-hover:bg-on-primary group-hover:text-primary flex items-center justify-center border-2 border-on-surface transition-colors shrink-0">
            <span class="material-symbols-outlined text-lg">work</span>
        </div>
        <span class="text-xs font-black uppercase tracking-widest leading-tight">Manage<br>Jobs</span>
    </a>
    <a href="applications.html" class="bg-surface-container-lowest border-2 border-on-surface p-4 boxy-shadow-sm flex items-center gap-3 hover:bg-secondary hover:text-on-secondary group transition-all cursor-pointer">
        <div class="w-10 h-10 bg-surface-variant group-hover:bg-on-secondary group-hover:text-secondary flex items-center justify-center border-2 border-on-surface transition-colors shrink-0">
            <span class="material-symbols-outlined text-lg">how_to_reg</span>
        </div>
        <span class="text-xs font-black uppercase tracking-widest leading-tight">Review<br>Apps</span>
    </a>
    <a href="messages.html" class="bg-surface-container-lowest border-2 border-on-surface p-4 boxy-shadow-sm flex items-center gap-3 hover:bg-tertiary hover:text-on-tertiary group transition-all cursor-pointer">
        <div class="w-10 h-10 bg-surface-variant group-hover:bg-on-tertiary group-hover:text-tertiary flex items-center justify-center border-2 border-on-surface transition-colors shrink-0">
            <span class="material-symbols-outlined text-lg">forum</span>
        </div>
        <span class="text-xs font-black uppercase tracking-widest leading-tight">Read<br>Messages</span>
    </a>
    <a href="company-profile.html" class="bg-surface-container-lowest border-2 border-on-surface p-4 boxy-shadow-sm flex items-center gap-3 hover:bg-on-surface hover:text-surface group transition-all cursor-pointer">
        <div class="w-10 h-10 bg-surface-variant group-hover:bg-surface group-hover:text-on-surface flex items-center justify-center border-2 border-surface transition-colors shrink-0">
            <span class="material-symbols-outlined text-lg">storefront</span>
        </div>
        <span class="text-xs font-black uppercase tracking-widest leading-tight">Edit<br>Profile</span>
    </a>
</div>

<!-- Recruiter Statistics -->
<h3 class="text-xl font-black text-on-surface uppercase tracking-tighter mb-4 flex items-center gap-2"><span class="material-symbols-outlined text-primary">monitoring</span> Performance Metrics</h3>
<div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
    <div class="bg-surface-container-highest border-2 border-on-surface p-5 boxy-shadow flex flex-col justify-between hover:-translate-y-1 transition-all relative overflow-hidden group">
        <div class="absolute -right-4 -top-4 w-16 h-16 bg-primary opacity-10 rounded-full group-hover:scale-150 transition-transform"></div>
        <div class="flex items-center gap-2 mb-2">
            <span class="material-symbols-outlined text-primary text-sm">work_outline</span>
            <span class="text-[10px] font-black uppercase text-on-surface-variant tracking-widest">Active Jobs</span>
        </div>
        <span id="stat-active-jobs" class="text-4xl font-black text-primary mt-1 font-stats-tabular relative z-10 animate-pulse">0</span>
    </div>
    <div class="bg-surface-container-highest border-2 border-on-surface p-5 boxy-shadow flex flex-col justify-between hover:-translate-y-1 transition-all relative overflow-hidden group">
        <div class="absolute -right-4 -top-4 w-16 h-16 bg-secondary opacity-10 rounded-full group-hover:scale-150 transition-transform"></div>
        <div class="flex items-center gap-2 mb-2">
            <span class="material-symbols-outlined text-secondary text-sm">group_add</span>
            <span class="text-[10px] font-black uppercase text-on-surface-variant tracking-widest">Applicants</span>
        </div>
        <span id="stat-total-applicants" class="text-4xl font-black text-secondary mt-1 font-stats-tabular relative z-10 animate-pulse">0</span>
    </div>
    <div class="bg-surface-container-highest border-2 border-on-surface p-5 boxy-shadow flex flex-col justify-between hover:-translate-y-1 transition-all relative overflow-hidden group">
        <div class="absolute -right-4 -top-4 w-16 h-16 bg-tertiary opacity-10 rounded-full group-hover:scale-150 transition-transform"></div>
        <div class="flex items-center gap-2 mb-2">
            <span class="material-symbols-outlined text-tertiary text-sm">event_available</span>
            <span class="text-[10px] font-black uppercase text-on-surface-variant tracking-widest">Interviews</span>
        </div>
        <span id="stat-interviews" class="text-4xl font-black text-tertiary mt-1 font-stats-tabular relative z-10 animate-pulse">0</span>
    </div>
    <div class="bg-primary border-2 border-on-surface p-5 boxy-shadow flex flex-col justify-between hover:-translate-y-1 transition-all relative overflow-hidden group text-on-primary">
        <div class="absolute -right-4 -top-4 w-16 h-16 bg-on-primary opacity-20 rounded-full group-hover:scale-150 transition-transform"></div>
        <div class="flex items-center gap-2 mb-2">
            <span class="material-symbols-outlined text-on-primary text-sm">verified</span>
            <span class="text-[10px] font-black uppercase tracking-widest">Total Hires</span>
        </div>
        <span id="stat-hires" class="text-4xl font-black mt-1 font-stats-tabular relative z-10 animate-pulse">0</span>
    </div>
</div>

<!-- Main Feed -->
<h3 class="text-xl font-black text-on-surface uppercase tracking-tighter mb-4 flex items-center gap-2"><span class="material-symbols-outlined text-secondary">history</span> Recent Applications</h3>
<div id="candidates-feed" class="grid grid-cols-1 md:grid-cols-2 gap-4">
    <!-- Candidates will load here via JS -->
    <div class="col-span-1 md:col-span-2 bg-surface-container-lowest border-2 border-dashed border-outline-variant p-10 flex flex-col items-center justify-center text-center">
        <span class="material-symbols-outlined text-4xl text-outline-variant mb-2 animate-bounce">inbox</span>
        <h4 class="text-lg font-bold text-on-surface">Loading Applicants...</h4>
        <p class="text-sm text-on-surface-variant">Connecting to intelligence engine.</p>
    </div>
</div>
"""

# Replace the content from "<!-- Dashboard Header -->" to the end of <div id="candidates-feed"> ... </div> (which is followed by </main>)
import re
pattern = re.compile(r'<!-- Dashboard Header -->.*?</main>', re.DOTALL)

def inject_content(match):
    # We want to replace everything up to </main>
    return new_dashboard_content + '\n</main>'

content = pattern.sub(inject_content, content)

# Remove animate-pulse classes from the JS loadDashboardStats
js_patch = """
            if (res.ok) {
                const el1 = document.getElementById('stat-active-jobs'); if(el1) { el1.textContent = stats.active_jobs || 0; el1.classList.remove('animate-pulse'); }
                const el2 = document.getElementById('stat-total-applicants'); if(el2) { el2.textContent = stats.total_applicants || 0; el2.classList.remove('animate-pulse'); }
                const el3 = document.getElementById('stat-interviews'); if(el3) { el3.textContent = stats.interviews || 0; el3.classList.remove('animate-pulse'); }
                const el4 = document.getElementById('stat-hires'); if(el4) { el4.textContent = stats.hires || 0; el4.classList.remove('animate-pulse'); }
            }
"""
content = re.sub(r'if \(res\.ok\) \{.*?(?=\} catch)', js_patch, content, flags=re.DOTALL)

empty_state_patch = """
            if (!candidates || !candidates.length) {
                feed.innerHTML = `
                <div class="col-span-1 md:col-span-2 bg-surface-container-lowest border-2 border-dashed border-outline-variant p-12 flex flex-col items-center justify-center text-center group hover:border-primary transition-colors">
                    <div class="w-16 h-16 bg-surface-variant rounded-full flex items-center justify-center mb-4 group-hover:bg-primary-container transition-colors">
                        <span class="material-symbols-outlined text-3xl text-on-surface-variant group-hover:text-primary transition-colors">sentiment_dissatisfied</span>
                    </div>
                    <h4 class="text-xl font-black text-on-surface uppercase tracking-tighter mb-2">No Applicants Yet</h4>
                    <p class="text-sm text-on-surface-variant max-w-md mb-6">Your job postings haven't received any new applications. Consider boosting your post or sharing it on social channels.</p>
                    <a href="post-job.html" class="px-6 py-3 bg-primary text-on-primary font-black uppercase tracking-widest text-xs border-2 border-on-surface boxy-shadow-sm hover:translate-y-[-2px] transition-all btn-pop">Post a New Job</a>
                </div>`;
                return;
            }
"""
content = re.sub(r'if \(!candidates \|\| !candidates\.length\) \{.*?(?=\n\s+feed\.innerHTML = candidates\.map)', empty_state_patch, content, flags=re.DOTALL)

with open(filepath, 'w') as f:
    f.write(content)

print("Employer dashboard updated successfully!")

import os

filepath = '/home/azureuser/project/shaqonet/frontend-web/candidate-dashboard.html'
with open(filepath, 'r') as f:
    content = f.read()

script = """
<script>
    const API_BASE = '/api';
    const token = localStorage.getItem('token');
    if(!token) window.location.href='login.html';

    async function loadDashboard() {
        try {
            // Load Jobs (Priority Opportunities)
            const jobsRes = await fetch(`${API_BASE}/jobs`);
            if (jobsRes.ok) {
                const jobs = await jobsRes.json();
                const grid = document.querySelector('section .grid');
                if (grid && jobs.length > 0) {
                    grid.innerHTML = ''; // clear static
                    jobs.slice(0,4).forEach(job => {
                        grid.innerHTML += `
                            <div class="animate-slide-in">
                                <div class="bg-surface-container-lowest border-2 border-on-surface rounded-none p-3 boxy-shadow-sm group cursor-pointer" onclick="window.location.href='job-detail.html?id=${job.id}'">
                                    <div class="flex justify-between mb-2 gap-2">
                                        <div class="flex gap-3">
                                            <div class="w-10 h-10 rounded-none border-2 border-on-surface bg-surface-variant flex items-center justify-center shrink-0">
                                                <span class="material-symbols-outlined text-primary text-xl">work</span>
                                            </div>
                                            <div>
                                                <h4 class="text-md font-bold text-primary group-hover:text-on-surface transition-colors leading-tight">${job.title}</h4>
                                                <p class="text-[10px] text-on-surface-variant uppercase font-medium">${job.company_name} • ${job.location || 'Remote'}</p>
                                            </div>
                                        </div>
                                        <div class="text-right">
                                            <span class="font-stats-tabular text-md font-black text-primary">${job.salary || 'Negotiable'}</span>
                                        </div>
                                    </div>
                                    <div class="flex flex-wrap gap-1 mb-2">
                                        <span class="px-1.5 py-0.5 bg-surface-container rounded-none text-[9px] text-on-surface-variant border border-on-surface">${job.type || 'Full-Time'}</span>
                                    </div>
                                    <div class="flex items-center justify-between pt-2 border-t border-outline-variant">
                                        <div class="flex items-center gap-1">
                                            <span class="material-symbols-outlined text-secondary text-[14px]">stars</span>
                                            <span class="text-[10px] text-secondary font-bold">Recommended</span>
                                        </div>
                                        <button class="px-3 py-1 bg-primary text-on-primary text-[9px] font-black uppercase border-2 border-on-surface boxy-shadow-sm btn-pop">Details</button>
                                    </div>
                                </div>
                            </div>
                        `;
                    });
                }
            }

            // Load Recent Activity (Applications)
            const appRes = await fetch(`${API_BASE}/jobs/my/applications`, { headers: { 'Authorization': 'Bearer ' + token } });
            if (appRes.ok) {
                const apps = await appRes.json();
                const activityContainer = document.querySelector('aside .relative.pl-6');
                if (activityContainer) {
                    activityContainer.innerHTML = '';
                    if(apps.length === 0) activityContainer.innerHTML = '<p class="text-sm text-on-surface-variant">No recent activity.</p>';
                    apps.slice(0,5).forEach(app => {
                        const date = new Date(app.applied_at).toLocaleDateString();
                        activityContainer.innerHTML += `
                            <div class="relative">
                            <div class="absolute -left-[31px] top-0 w-3 h-3 rounded-none bg-primary ring-4 ring-surface"></div>
                            <p class="font-label-caps text-outline mb-1 uppercase">${date}</p>
                            <p class="font-body-sm text-on-surface font-medium">Applied: ${app.status || 'Pending'}</p>
                            <p class="font-body-sm text-on-surface-variant">Job ID: ${app.job_id}</p>
                            </div>
                        `;
                    });
                }
                
                // Update Summary Card
                const totalApps = document.querySelector('.font-stats-tabular.text-h1');
                if(totalApps) totalApps.textContent = apps.length;
            }

            // Load Notifications into context panel
            const notifRes = await fetch(`${API_BASE}/notifications`, { headers: { 'Authorization': 'Bearer ' + token } });
            if (notifRes.ok) {
                const notifs = await notifRes.json();
                const contextContainer = document.querySelector('.space-y-md.overflow-y-auto');
                if (contextContainer && notifs.length > 0) {
                    contextContainer.innerHTML = '';
                    notifs.slice(0,4).forEach(n => {
                        contextContainer.innerHTML += `
                            <div class="p-md rounded-none bg-surface-container-highest border-2 border-on-surface boxy-shadow-sm hover:translate-y-[-2px] transition-all animate-slide-in cursor-pointer">
                            <div class="flex items-center gap-2 mb-xs text-primary">
                            <span class="material-symbols-outlined text-body-md" style="font-variation-settings: 'FILL' 1;">notifications</span>
                            <span class="font-body-sm font-bold">${new Date(n.created_at).toLocaleDateString()}</span>
                            </div>
                            <p class="font-body-sm text-on-surface-variant">${n.content}</p>
                            </div>
                        `;
                    });
                }
            }
        } catch (e) {
            console.error('Error loading dashboard data', e);
        }
    }

    document.addEventListener('DOMContentLoaded', loadDashboard);
</script>
</body>
"""

if '<script>' not in content.split('</body>')[0].split('</footer>')[-1]:
    content = content.replace('</body>', script)
    with open(filepath, 'w') as f:
        f.write(content)
    print("Candidate dashboard patched.")
else:
    print("Candidate dashboard already has script.")

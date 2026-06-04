import os
import re

manage_jobs_path = '/home/azureuser/project/shaqonet/frontend-web/manage-jobs.html'
applications_path = '/home/azureuser/project/shaqonet/frontend-web/applications.html'

def patch_file(filepath, search_regex, replacement_str):
    if not os.path.exists(filepath): return
    with open(filepath, 'r') as f:
        content = f.read()
    content = re.sub(search_regex, replacement_str, content, flags=re.DOTALL)
    with open(filepath, 'w') as f:
        f.write(content)

# Patch Manage Jobs Empty State
manage_jobs_empty = """        if (!jobs.length) {
            tbody.innerHTML = `<tr><td colspan="5" class="p-12">
                <div class="flex flex-col items-center justify-center text-center">
                    <div class="w-16 h-16 bg-surface-variant rounded-full flex items-center justify-center mb-4 border-2 border-on-surface">
                        <span class="material-symbols-outlined text-3xl text-on-surface-variant">assignment_add</span>
                    </div>
                    <h4 class="text-xl font-black text-on-surface uppercase tracking-tighter mb-2">No Jobs Posted</h4>
                    <p class="text-sm text-on-surface-variant max-w-md mb-6">You haven't posted any jobs yet. Create your first job posting to start attracting top talent.</p>
                    <a href="post-job.html" class="px-6 py-3 bg-primary text-on-primary font-black uppercase tracking-widest text-xs border-2 border-on-surface boxy-shadow-sm hover:translate-y-[-2px] transition-all btn-pop">Post a New Job</a>
                </div>
            </td></tr>`;
            return;
        }"""
patch_file(manage_jobs_path, r"if \(!jobs\.length\) \{.*?return;\n\s+\}", manage_jobs_empty)


# Patch Applications Empty State
applications_empty = """        if (!apps.length) {
            tbody.innerHTML = `<tr><td colspan="6" class="p-12">
                <div class="flex flex-col items-center justify-center text-center">
                    <div class="w-16 h-16 bg-surface-variant rounded-full flex items-center justify-center mb-4 border-2 border-on-surface">
                        <span class="material-symbols-outlined text-3xl text-on-surface-variant">inbox</span>
                    </div>
                    <h4 class="text-xl font-black text-on-surface uppercase tracking-tighter mb-2">No Applications Yet</h4>
                    <p class="text-sm text-on-surface-variant max-w-md mb-6">You haven't received any applications for your posted jobs. Check back soon!</p>
                    <a href="manage-jobs.html" class="px-6 py-3 bg-secondary text-on-secondary font-black uppercase tracking-widest text-xs border-2 border-on-surface boxy-shadow-sm hover:translate-y-[-2px] transition-all btn-pop">View Job Postings</a>
                </div>
            </td></tr>`;
            return;
        }"""
patch_file(applications_path, r"if \(!apps\.length\) \{.*?return;\n\s+\}", applications_empty)

print("Empty states patched!")

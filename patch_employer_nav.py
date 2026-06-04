import os
import glob
import re

FRONTEND_DIR = '/home/azureuser/project/shaqonet/frontend-web'

employer_pages = [
    'employer-dashboard.html',
    'talent-pool.html',
    'manage-jobs.html',
    'applications.html',
    'company-profile.html',
    'post-job.html'
]

# We need a robust way to replace the entire <nav class="hidden xl:flex ..."> block
# and the <nav class="xl:hidden ..."> block.

def generate_desktop_nav(active_page):
    links = [
        ('employer-dashboard.html', 'dashboard', 'Dashboard', 'dashboard.html' in active_page),
        ('talent-pool.html', 'group', 'Talent Pool', 'talent-pool.html' in active_page),
        ('manage-jobs.html', 'assignment', 'Manage Jobs', 'manage-jobs.html' in active_page),
        ('applications.html', 'how_to_reg', 'Applicants', 'applications.html' in active_page),
        ('company-profile.html', 'business', 'Company Profile', 'company-profile.html' in active_page)
    ]
    
    html = '<nav class="hidden xl:flex items-center gap-1 mx-auto">\n'
    for href, icon, text, is_active in links:
        if is_active:
            classes = 'flex items-center gap-2 px-3 py-2 rounded-none text-primary dark:text-inverse-primary font-bold bg-surface-container-high dark:bg-primary-container transition-colors duration-200'
            icon_style = ' style="font-variation-settings: \'FILL\' 1;"'
        else:
            classes = 'flex items-center gap-2 px-3 py-2 rounded-none text-on-surface-variant dark:text-outline-variant hover:bg-surface-container-high dark:hover:bg-primary-container transition-colors duration-200'
            icon_style = ''
            
        html += f'<a class="{classes}" href="{href}">\n<span class="material-symbols-outlined text-[20px]"{icon_style}>{icon}</span>\n<span class="text-body-sm whitespace-nowrap">{text}</span>\n</a>\n'
    html += '</nav>'
    return html

def generate_mobile_nav(active_page):
    links = [
        ('employer-dashboard.html', 'dashboard', 'Dash', 'dashboard.html' in active_page),
        ('talent-pool.html', 'group', 'Talent', 'talent-pool.html' in active_page),
        ('manage-jobs.html', 'assignment', 'Jobs', 'manage-jobs.html' in active_page),
        ('applications.html', 'how_to_reg', 'Apps', 'applications.html' in active_page),
        ('company-profile.html', 'business', 'Profile', 'company-profile.html' in active_page)
    ]
    
    html = '<nav class="xl:hidden fixed top-20 left-0 right-0 z-50 bg-surface border-b-4 border-on-surface flex justify-around items-center h-16 boxy-shadow">\n'
    for href, icon, text, is_active in links:
        if is_active:
            classes = 'flex flex-col items-center justify-center w-full h-full text-primary'
            icon_style = ' style="font-variation-settings: \'FILL\' 1;"'
        else:
            classes = 'flex flex-col items-center justify-center w-full h-full text-on-surface-variant'
            icon_style = ''
            
        html += f'<a href="{href}" class="{classes}">\n<span class="material-symbols-outlined text-[20px]"{icon_style}>{icon}</span>\n<span class="text-[10px] font-black uppercase tracking-tighter">{text}</span>\n</a>\n'
    html += '</nav>'
    return html

for page in employer_pages:
    path = os.path.join(FRONTEND_DIR, page)
    if not os.path.exists(path):
        continue
        
    with open(path, 'r') as f:
        content = f.read()
        
    # Replace Desktop Nav
    desktop_pattern = re.compile(r'<nav class="hidden xl:flex.*?</nav>', re.DOTALL)
    content = desktop_pattern.sub(generate_desktop_nav(page).replace('\\', '\\\\'), content)
    
    # Replace Mobile Nav
    mobile_pattern = re.compile(r'<nav class="xl:hidden.*?</nav>', re.DOTALL)
    content = mobile_pattern.sub(generate_mobile_nav(page).replace('\\', '\\\\'), content)
    
    with open(path, 'w') as f:
        f.write(content)

print("Navigation patched successfully!")

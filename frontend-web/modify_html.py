import re

files = [
    ('admin.html', 'Super Admin'),
    ('admin-user-dash.html', 'User Dash'),
    ('admin-jobs-board.html', 'Jobs Board'),
    ('admin-tenders.html', 'Manage Tenders')
]

for filename, active_tab in files:
    with open(filename, 'r') as f:
        content = f.read()

    # 1. Update Top Nav
    nav_html = """    <nav class="hidden xl:flex items-center gap-1 mx-auto">
        <a class="flex items-center gap-2 px-4 py-2 {} text-sm uppercase tracking-widest {} transition-colors" href="admin.html">
            <span class="material-symbols-outlined text-[18px]" style="font-variation-settings:'FILL' 1;">admin_panel_settings</span>
            Super Admin
        </a>
        <a class="flex items-center gap-2 px-4 py-2 {} text-sm uppercase tracking-widest {} transition-colors" href="admin-user-dash.html">
            <span class="material-symbols-outlined text-[18px]">group</span>
            User Dash
        </a>
        <a class="flex items-center gap-2 px-4 py-2 {} text-sm uppercase tracking-widest {} transition-colors" href="admin-jobs-board.html">
            <span class="material-symbols-outlined text-[18px]">work</span>
            Jobs Board
        </a>
        <a class="flex items-center gap-2 px-4 py-2 {} text-sm uppercase tracking-widest {} transition-colors" href="admin-tenders.html">
            <span class="material-symbols-outlined text-[18px]">request_quote</span>
            Manage Tenders
        </a>
    </nav>"""
    
    active_classes = "border-b-2 border-primary text-primary font-bold"
    inactive_classes = "text-on-surface-variant hover:text-primary font-medium"
    
    formatted_nav = nav_html.format(
        active_classes if active_tab == 'Super Admin' else "",
        "" if active_tab == 'Super Admin' else inactive_classes,
        
        active_classes if active_tab == 'User Dash' else "",
        "" if active_tab == 'User Dash' else inactive_classes,
        
        active_classes if active_tab == 'Jobs Board' else "",
        "" if active_tab == 'Jobs Board' else inactive_classes,
        
        active_classes if active_tab == 'Manage Tenders' else "",
        "" if active_tab == 'Manage Tenders' else inactive_classes
    )

    # Clean up empty class spaces
    formatted_nav = formatted_nav.replace('  ', ' ')
    
    # Replace existing nav
    content = re.sub(r'<nav class="hidden xl:flex items-center gap-1 mx-auto">.*?</nav>', formatted_nav, content, flags=re.DOTALL)

    # 2. Remove middle Tabs
    content = re.sub(r'<!-- Tabs Navigation -->\s*<div class="flex gap-2 md:gap-4 border-b-2 border-on-surface/10 pb-4 mb-8 font-black uppercase tracking-widest text-\[10px\] md:text-xs">.*?</div>', '', content, flags=re.DOTALL)

    # 3. Handle Visibility
    content = content.replace('<div id="panel-dashboard" class="space-y-8">', '<div id="panel-dashboard" class="hidden space-y-8">')
    content = content.replace('<div id="panel-dashboard" class="hidden space-y-8">', '<div id="panel-dashboard" class="hidden space-y-8">') # Just in case it was already hidden
    content = content.replace('<div id="panel-jobs" class="hidden space-y-8">', '<div id="panel-jobs" class="hidden space-y-8">')
    content = content.replace('<div id="panel-tenders" class="hidden space-y-8">', '<div id="panel-tenders" class="hidden space-y-8">')
    
    if active_tab == 'Super Admin' or active_tab == 'User Dash':
        content = content.replace('<div id="panel-dashboard" class="hidden space-y-8">', '<div id="panel-dashboard" class="space-y-8">')
    elif active_tab == 'Jobs Board':
        content = content.replace('<div id="panel-jobs" class="hidden space-y-8">', '<div id="panel-jobs" class="space-y-8">')
    elif active_tab == 'Manage Tenders':
        content = content.replace('<div id="panel-tenders" class="hidden space-y-8">', '<div id="panel-tenders" class="space-y-8">')

    # 4. Remove switchTab function and calls
    content = re.sub(r'// Switch between admin sections\s*function switchTab\(tabId\) \{.*?\n\}\n', '', content, flags=re.DOTALL)
    content = re.sub(r'switchTab\(\'[a-z]+\'\);\n', '', content)

    # Fix page titles for tenders
    if active_tab == 'Manage Tenders':
        content = content.replace('<h1 class="text-4xl font-black uppercase tracking-tight">Super Admin <span class="text-primary">Console</span></h1>', '<h1 class="text-4xl font-black uppercase tracking-tight">Manage <span class="text-primary">Tenders</span></h1>')
        content = content.replace('<p class="text-on-surface-variant font-medium mt-1">Real-time platform analytics & MySQL database controls</p>', '<p class="text-on-surface-variant font-medium mt-1">Super Admin tenders and procurement management</p>')

    with open(filename, 'w') as f:
        f.write(content)

print("Files updated successfully!")

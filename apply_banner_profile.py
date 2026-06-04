import os
import re

cp_path = '/home/azureuser/project/shaqonet/frontend-web/company-profile.html'
with open(cp_path, 'r') as f:
    cp_content = f.read()

# We want to replace the <h1 ...>Company Profile</h1> and the form block with the enhanced version but using SaaS styling.

enhanced_form = """
<div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
    <h1 class="font-h1 text-4xl text-primary">Company Profile</h1>
    <a href="public-company.html" target="_blank" class="px-6 py-2 bg-surface text-on-surface border border-outline-variant rounded-full font-black uppercase tracking-widest text-xs shadow-sm hover:shadow-md hover:-translate-y-1 hover:bg-primary hover:text-on-primary hover:border-primary transition-all flex items-center gap-2 group cursor-pointer">
        <span class="material-symbols-outlined text-sm">visibility</span> Public Profile Preview
    </a>
</div>

<div class="bg-surface-container-lowest border border-outline-variant shadow-sm rounded-xl p-0 max-w-4xl overflow-hidden mb-8">
    <!-- Cover Image Preview -->
    <div class="relative w-full h-48 bg-surface-variant border-b border-outline-variant group">
        <img id="cover-preview" src="assets/img/default-cover.jpg" onerror="this.style.display='none';" class="w-full h-full object-cover" />
        <div class="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <label for="cp-cover" class="cursor-pointer px-4 py-2 bg-surface text-on-surface border border-outline-variant rounded-full shadow-sm font-black text-xs uppercase tracking-widest hover:bg-primary hover:text-on-primary hover:border-primary transition-colors">Change Cover Image</label>
        </div>
    </div>
    
    <div class="p-6 md:p-8 relative">
        <!-- Logo Preview -->
        <div class="absolute -top-16 left-6 md:left-8 w-24 h-24 bg-surface border-4 border-surface shadow-md rounded-xl flex items-center justify-center overflow-hidden group">
            <img id="logo-preview" src="assets/img/profile_icon.jpg" onerror="this.src='assets/img/profile_icon.jpg'" class="w-full h-full object-cover" />
            <div class="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <label for="cp-logo" class="cursor-pointer text-surface material-symbols-outlined">edit</label>
            </div>
        </div>

        <form id="company-profile-form" class="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12">
            
            <input type="file" accept="image/*" id="cp-logo" class="hidden" onchange="previewImage(this, 'logo-preview')">
            <input type="file" accept="image/*" id="cp-cover" class="hidden" onchange="previewImage(this, 'cover-preview')">

            <div class="md:col-span-2">
                <h3 class="text-xl font-bold text-on-surface border-b border-outline-variant pb-2 mb-4">Basic Information</h3>
            </div>

            <div class="md:col-span-1">
                <label class="block text-xs font-black uppercase tracking-widest mb-1 text-on-surface-variant">Company Name</label>
                <input type="text" id="cp-name" class="w-full border border-outline-variant rounded-lg p-3 text-sm bg-surface transition-colors">
            </div>
            <div class="md:col-span-1">
                <label class="block text-xs font-black uppercase tracking-widest mb-1 text-on-surface-variant">Industry</label>
                <input type="text" id="cp-industry" placeholder="e.g. Technology, Healthcare" class="w-full border border-outline-variant rounded-lg p-3 text-sm bg-surface transition-colors">
            </div>
            
            <div class="md:col-span-1">
                <label class="block text-xs font-black uppercase tracking-widest mb-1 text-on-surface-variant">Company Size</label>
                <input type="text" id="cp-size" placeholder="e.g. 50-200" class="w-full border border-outline-variant rounded-lg p-3 text-sm bg-surface transition-colors">
            </div>
            <div class="md:col-span-1">
                <label class="block text-xs font-black uppercase tracking-widest mb-1 text-on-surface-variant">Founded Year</label>
                <input type="number" id="cp-year" placeholder="YYYY" class="w-full border border-outline-variant rounded-lg p-3 text-sm bg-surface transition-colors">
            </div>

            <div class="md:col-span-2">
                <h3 class="text-xl font-bold text-on-surface border-b border-outline-variant pb-2 mb-4 mt-4">Contact & Location</h3>
            </div>

            <div class="md:col-span-1">
                <label class="block text-xs font-black uppercase tracking-widest mb-1 text-on-surface-variant">Email</label>
                <input type="email" id="cp-email" class="w-full border border-outline-variant rounded-lg p-3 text-sm bg-surface transition-colors">
            </div>
            <div class="md:col-span-1">
                <label class="block text-xs font-black uppercase tracking-widest mb-1 text-on-surface-variant">Phone</label>
                <input type="text" id="cp-phone" class="w-full border border-outline-variant rounded-lg p-3 text-sm bg-surface transition-colors">
            </div>

            <div class="md:col-span-1">
                <label class="block text-xs font-black uppercase tracking-widest mb-1 text-on-surface-variant">Website</label>
                <input type="url" id="cp-website" placeholder="https://..." class="w-full border border-outline-variant rounded-lg p-3 text-sm bg-surface transition-colors">
            </div>
            <div class="md:col-span-1">
                <label class="block text-xs font-black uppercase tracking-widest mb-1 text-on-surface-variant">Headquarters Location</label>
                <input type="text" id="cp-address" placeholder="City, Country" class="w-full border border-outline-variant rounded-lg p-3 text-sm bg-surface transition-colors">
            </div>

            <div class="md:col-span-2">
                <h3 class="text-xl font-bold text-on-surface border-b border-outline-variant pb-2 mb-4 mt-4">About Us</h3>
            </div>

            <div class="md:col-span-2">
                <label class="block text-xs font-black uppercase tracking-widest mb-1 text-on-surface-variant">Company Description</label>
                <textarea id="cp-about" rows="6" placeholder="Describe your company's mission, vision, and culture..." class="w-full border border-outline-variant rounded-lg p-3 text-sm bg-surface transition-colors"></textarea>
            </div>

            <div class="md:col-span-2 pt-4">
                <button type="submit" id="save-btn" class="w-full md:w-auto px-8 py-3 bg-primary text-on-primary font-black uppercase tracking-widest border border-outline-variant btn-pop shadow-md rounded-full hover:shadow-xl hover:-translate-y-1 hover:scale-[1.02] transition-all flex items-center justify-center gap-2">
                    <span class="material-symbols-outlined">save</span> Save Profile
                </button>
            </div>
        </form>
    </div>
</div>
"""

# Find the h1 and replace up to </form></div>
pattern = re.compile(r'<h1 class="font-h1 text-4xl text-primary mb-6">Company Profile</h1>.*?</div>\s*<script>', re.DOTALL)

def replacer(match):
    return enhanced_form + '\n<script>\n    function previewImage(input, imgId) { if(input.files && input.files[0]) { const r = new FileReader(); r.onload = e => { const img=document.getElementById(imgId); img.src=e.target.result; img.style.display="block"; }; r.readAsDataURL(input.files[0]); } }\n'

cp_content = pattern.sub(replacer, cp_content)

# Update javascript
js_load_patch = """
                if(data.company.logo) { document.getElementById('logo-preview').src = data.company.logo; document.getElementById('logo-preview').style.display='block'; }
                if(data.company.cover_image) { document.getElementById('cover-preview').src = data.company.cover_image; document.getElementById('cover-preview').style.display='block'; }
"""
cp_content = re.sub(r"document.getElementById\('cp-logo'\)\.setAttribute.*?;", "", cp_content)
cp_content = re.sub(r"document.getElementById\('cp-cover'\)\.setAttribute.*?;", js_load_patch, cp_content)

js_submit_patch = """
        const btn = document.getElementById('save-btn');
        const origText = btn.innerHTML;
        btn.innerHTML = '<span class="material-symbols-outlined animate-spin">refresh</span> Saving...';
        btn.disabled = true;

        async function uploadFile(file, fieldname) {
            const fd = new FormData();
            fd.append('file', file);
            const r = await fetch('/api/upload', { method:'POST', headers:{'Authorization':'Bearer '+token}, body: fd });
            const d = await r.json();
            return d.url || null;
        }
        
        let logoVal = document.getElementById('logo-preview').src;
        if(logoVal.includes('assets/img')) logoVal = ''; // default
        if(document.getElementById('cp-logo').files[0]) logoVal = await uploadFile(document.getElementById('cp-logo').files[0], 'logo');
        
        let coverVal = document.getElementById('cover-preview').src;
        if(coverVal.includes('assets/img')) coverVal = '';
        if(document.getElementById('cp-cover').files[0]) coverVal = await uploadFile(document.getElementById('cp-cover').files[0], 'cover');
"""
cp_content = re.sub(r"async function uploadFile.*?document\.getElementById\('cp-cover'\)\.files\[0\], 'cover'\);", js_submit_patch, cp_content, flags=re.DOTALL)

cp_content = cp_content.replace("alert('Company Profile Saved!');", "btn.innerHTML = '<span class=\"material-symbols-outlined\">check</span> Saved!'; setTimeout(()=> { btn.innerHTML = origText; btn.disabled=false; }, 2000);")
cp_content = cp_content.replace("alert('Error saving profile');", "alert('Error saving profile'); btn.innerHTML = origText; btn.disabled=false;")


with open(cp_path, 'w') as f:
    f.write(cp_content)

print("Restored banner UI with SaaS styles!")

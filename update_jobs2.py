import re

with open("frontend-web/jobs.html", "r") as f:
    content = f.read()

# Make the article tags flex columns so they have uniform height in the grid
content = content.replace(
    '<article class="bg-surface border-2 border-on-surface rounded-none overflow-hidden group boxy-shadow-sm hover:translate-y-[-4px] transition-all duration-200 animate-slide-in">',
    '<article class="bg-surface border-2 border-on-surface rounded-none overflow-hidden group boxy-shadow-sm hover:translate-y-[-4px] transition-all duration-200 animate-slide-in flex flex-col h-full">'
)

content = content.replace(
    '<article class="bg-surface border-2 border-on-surface rounded-none overflow-hidden group boxy-shadow-sm transition-all duration-200">',
    '<article class="bg-surface border-2 border-on-surface rounded-none overflow-hidden group boxy-shadow-sm transition-all duration-200 flex flex-col h-full">'
)

# Push the bottom section to the bottom using mt-auto
content = content.replace(
    '<div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between border-t-2 border-on-surface/10 pt-lg gap-4">',
    '<div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between border-t-2 border-on-surface/10 pt-4 gap-4 mt-auto">'
)

# Reduce margins for compactness
content = content.replace('mb-md', 'mb-3')
content = content.replace('mb-lg', 'mb-4')

# Replace the text inside the matched boxes to be smaller
content = content.replace(
    'text-body-sm text-on-surface',
    'text-[12px] leading-relaxed text-on-surface'
)

with open("frontend-web/jobs.html", "w") as f:
    f.write(content)

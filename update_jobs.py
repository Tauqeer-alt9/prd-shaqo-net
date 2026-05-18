import re

with open("frontend-web/jobs.html", "r") as f:
    content = f.read()

# 1. Update the main container layout
content = content.replace(
    '<div class="max-w-3xl mx-auto py-md px-4 md:px-md">',
    '<div class="max-w-6xl mx-auto py-md px-4 md:px-md">'
)

content = content.replace(
    '<div class="space-y-lg">',
    '<div class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">'
)

# 2. Shrink Job Cards padding & sizing
content = content.replace(
    '<div class="p-4 md:p-lg">',
    '<div class="p-4">'
)

content = content.replace(
    '<div class="w-14 h-14 bg-surface-container',
    '<div class="w-10 h-10 bg-surface-container'
)

content = content.replace(
    'text-3xl',
    'text-xl'
)

content = content.replace(
    'text-xl md:text-h2 text-on-surface leading-tight mb-1 font-bold',
    'text-lg text-on-surface leading-tight mb-0.5 font-bold'
)

content = content.replace(
    'text-body-sm md:text-body-md text-on-surface-variant font-medium uppercase tracking-tight',
    'text-[10px] text-on-surface-variant font-black uppercase tracking-tight'
)

content = content.replace(
    'text-stats-tabular text-lg md:text-body-lg font-black text-primary',
    'text-stats-tabular text-md font-black text-primary'
)

content = content.replace(
    'px-8 py-3',
    'px-4 py-2'
)

content = content.replace(
    'px-6 py-3',
    'px-3 py-2'
)

# 3. Simplify image height on card 3
content = content.replace(
    '<div class="h-40 md:h-48 w-full relative overflow-hidden">',
    '<div class="h-24 w-full relative overflow-hidden">'
)

with open("frontend-web/jobs.html", "w") as f:
    f.write(content)

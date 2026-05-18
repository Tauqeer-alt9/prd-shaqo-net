import re

with open("frontend-web/jobs.html", "r") as f:
    content = f.read()

# 1. Clean up Card 2 wrapper
# Find the Card 2 block
# We want to replace:
# <div class="animate-slide-in" style="animation-delay: 0.1s;">
#     <article class="bg-surface border-2 border-on-surface rounded-none overflow-hidden group boxy-shadow-sm transition-all duration-200 flex flex-col h-full">
# with:
#     <article class="bg-surface border-2 border-on-surface rounded-none overflow-hidden group boxy-shadow-sm transition-all duration-200 flex flex-col h-full animate-slide-in" style="animation-delay: 0.1s;">

content = content.replace(
    '<div class="animate-slide-in" style="animation-delay: 0.1s;">\n    <article class="bg-surface border-2 border-on-surface rounded-none overflow-hidden group boxy-shadow-sm transition-all duration-200 flex flex-col h-full">',
    '<article class="bg-surface border-2 border-on-surface rounded-none overflow-hidden group boxy-shadow-sm transition-all duration-200 flex flex-col h-full animate-slide-in" style="animation-delay: 0.1s;">'
)

# And we need to remove the closing </div> of Card 2.
# Card 2 ends before <!-- Job Card 3 -->
# Let's replace:
#     </article>\n</div>\n\n<!-- Job Card 3 -->
# with:
#     </article>\n\n<!-- Job Card 3 -->

content = content.replace(
    '    </article>\n</div>\n\n<!-- Job Card 3 -->',
    '    </article>\n\n<!-- Job Card 3 -->'
)


# 2. Clean up Card 3 wrapper
# Replace:
# <div class="animate-slide-in" style="animation-delay: 0.2s;">
#     <article class="bg-surface border-2 border-on-surface rounded-none overflow-hidden group boxy-shadow-sm transition-all duration-200 flex flex-col h-full">
# with:
#     <article class="bg-surface border-2 border-on-surface rounded-none overflow-hidden group boxy-shadow-sm transition-all duration-200 flex flex-col h-full animate-slide-in" style="animation-delay: 0.2s;">

content = content.replace(
    '<div class="animate-slide-in" style="animation-delay: 0.2s;">\n    <article class="bg-surface border-2 border-on-surface rounded-none overflow-hidden group boxy-shadow-sm transition-all duration-200 flex flex-col h-full">',
    '<article class="bg-surface border-2 border-on-surface rounded-none overflow-hidden group boxy-shadow-sm transition-all duration-200 flex flex-col h-full animate-slide-in" style="animation-delay: 0.2s;">'
)

# Remove the closing </div> of Card 3
# Card 3 ends before </div>\n</div>\n</main>
# Let's replace:
#     </article>\n</div>\n\n</div>\n</div>\n</main>
# with:
#     </article>\n\n</div>\n</div>\n</main>

content = content.replace(
    '    </article>\n</div>\n\n</div>\n</div>\n</main>',
    '    </article>\n\n</div>\n</div>\n</main>'
)

with open("frontend-web/jobs.html", "w") as f:
    f.write(content)

print("Cleaned up grid card wrappers successfully!")

// Theme toggling logic
function toggleTheme() {
    const htmlElement = document.documentElement;
    const isDark = htmlElement.classList.contains('dark');
    
    if (isDark) {
        htmlElement.classList.remove('dark');
        htmlElement.classList.add('light');
        localStorage.setItem('theme', 'light');
    } else {
        htmlElement.classList.remove('light');
        htmlElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
    }
}

// Initialize theme on load
(function() {
    const savedTheme = localStorage.getItem('theme');
    const htmlElement = document.documentElement;
    if (savedTheme === 'dark') {
        htmlElement.classList.remove('light');
        htmlElement.classList.add('dark');
    } else {
        // default to light if nothing is saved
        htmlElement.classList.remove('dark');
        htmlElement.classList.add('light');
    }
})();

// Attach to settings icon when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Find the settings button/icon across all pages. 
    // They usually have a span containing 'settings'
    const settingsIcons = document.querySelectorAll('span.material-symbols-outlined');
    for (let icon of settingsIcons) {
        if (icon.textContent.trim() === 'settings') {
            const btn = icon.closest('button') || icon.closest('a');
            if (btn) {
                // Change the icon to toggle based on theme? No, user said "in setting icon"
                // Let's just make clicking the settings icon toggle the theme, 
                // and optionally change its icon to dark_mode/light_mode
                icon.textContent = document.documentElement.classList.contains('dark') ? 'light_mode' : 'dark_mode';
                
                btn.addEventListener('click', (e) => {
                    e.preventDefault();
                    toggleTheme();
                    icon.textContent = document.documentElement.classList.contains('dark') ? 'light_mode' : 'dark_mode';
                });
            }
        }
    }
});

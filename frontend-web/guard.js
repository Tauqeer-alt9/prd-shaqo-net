// guard.js - Global Authentication Guard
(function() {
    const publicPages = [
        'landing.html',
        'features.html',
        'about.html',
        'login.html',
        'signup.html',
        'landing',
        'features',
        'about',
        'login',
        'signup'
    ];
    
    // Normalize current path
    const path = window.location.pathname;
    let page = path.split('/').pop();
    
    // If it's a directory-like path, split might return empty or we're at root
    if (path === '/' || path === '' || page === '') {
        const user = localStorage.getItem('user');
        if (user) {
            window.location.replace('index.html');
        } else {
            window.location.replace('landing.html');
        }
        return;
    }

    const user = localStorage.getItem('user');
    const isPublicPage = publicPages.includes(page);

    if (!user && !isPublicPage) {
        // Force redirect to login for protected pages
        console.log("Access Denied: Redirecting to login.html...");
        window.location.replace('login.html');
    } else if (user && (page === 'login.html' || page === 'signup.html' || page === 'login' || page === 'signup')) {
        // Redirect to dashboard if already logged in
        window.location.replace('index.html');
    }
})();

// Global logout function
window.logoutUser = function() {
    localStorage.removeItem('user');
    window.location.replace('login.html');
};

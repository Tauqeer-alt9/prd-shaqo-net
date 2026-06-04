/**
 * Authentication Logic for Shaqonet
 * Handles real Google Login and simulated LinkedIn login
 */

const GOOGLE_CLIENT_ID = "751382659601-22403qumlrpq9vv88rmohb7cb3tnaobl.apps.googleusercontent.com";
const getApiBase = () => {
    return '/api';
};
const API_BASE_URL = `${getApiBase()}/users`;

const authState = {
    isLoading: false,
    user: null
};

/**
 * Show/Hide Loading Overlay with Animation
 */
function toggleLoading(show, message = "") {
    const overlay = document.getElementById('loading-overlay');
    if (!overlay) return;

    if (show) {
        if (message) {
            const text = overlay.querySelector('p');
            if (text) text.textContent = message;
        }
        overlay.classList.remove('hidden');
        setTimeout(() => {
            overlay.classList.remove('opacity-0');
            overlay.classList.add('opacity-100');
        }, 10);
    } else {
        overlay.classList.remove('opacity-100');
        overlay.classList.add('opacity-0');
        setTimeout(() => {
            overlay.classList.add('hidden');
        }, 300);
    }
}

/**
 * Initialize Google Identity Services
 */
function initGoogleAuth() {
    if (typeof google === 'undefined') {
        console.error('Google SDK not loaded');
        return;
    }

    google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleCredentialResponse,
        auto_select: false,
        cancel_on_tap_outside: true
    });

    // Render the button invisibly over the custom Google button
    const googleBtnContainers = document.querySelectorAll('.google-btn-container');
    googleBtnContainers.forEach(container => {
        // Clear previous iframes if any
        const existingIframe = container.querySelector('iframe');
        if (existingIframe) existingIframe.remove();

        google.accounts.id.renderButton(container, {
            type: 'standard',
            shape: 'rectangular',
            theme: 'outline',
            size: 'large',
            text: 'signin_with',
            width: container.offsetWidth
        });
        
        // Wait for iframe to be created
        const checkIframe = setInterval(() => {
            const iframe = container.querySelector('iframe');
            if (iframe) {
                iframe.style.opacity = '0';
                iframe.style.position = 'absolute';
                iframe.style.top = '0';
                iframe.style.left = '0';
                iframe.style.width = '100%';
                iframe.style.height = '100%';
                iframe.style.zIndex = '10';
                clearInterval(checkIframe);
            }
        }, 100);

        // DEVELOPMENT BYPASS: Double-click to trigger simulated login if origin is blocked
        container.addEventListener('dblclick', () => {
            console.log("Dev Mode: Triggering simulated Google login...");
            handleGoogleCredentialResponse({ credential: 'dev-token' });
        });
        
        // Mobile-friendly: Add a small delay then allow click if no GIS response
        container.addEventListener('click', (e) => {
            // If the user clicks and we're in development, we can show a hint
            console.log("Google Auth requested. If origin is blocked, double-click for Demo Mode.");
        });
    });
}

/**
 * Handle the credential response from Google
 */
async function handleGoogleCredentialResponse(response) {
    console.log("Credential received, initiating backend sync...");
    toggleLoading(true, "Synchronizing Intelligence Profile...");
    
    try {
        const res = await fetch(`${API_BASE_URL}/google-login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: response.credential })
        });

        const data = await res.json();
        if (res.ok) {
            console.log('Login successful:', data);
            localStorage.setItem('user', JSON.stringify(data.user));
            
            toggleLoading(true, "Authentication Verified. Redirecting...");
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } else {
            toggleLoading(false);
            alert('Login failed: ' + data.message);
        }
    } catch (error) {
        console.error('Auth Error:', error);
        toggleLoading(false);
        alert('Could not connect to authentication server. Please ensure the backend is running.');
    }
}

/**
 * Fallback for social login (LinkedIn remains simulated for now)
 */
function handleSocialLogin(platform) {
    if (platform === 'google') {
        // Real Google is handled by the GIS button overlay
        return;
    }

    if (authState.isLoading) return;
    authState.isLoading = true;
    
    toggleLoading(true, `Connecting to ${platform.toUpperCase()} Pulse...`);

    setTimeout(() => {
        window.location.href = 'index.html';
    }, 2000);
}

document.addEventListener('DOMContentLoaded', () => {
    // Wait for Google script to load then init
    const checkGoogle = setInterval(() => {
        if (typeof google !== 'undefined' && google.accounts) {
            initGoogleAuth();
            clearInterval(checkGoogle);
        }
    }, 100);

    // Stream Preference Buttons Toggling (signup.html)
    const prefButtons = document.querySelectorAll('button[type="button"]');
    prefButtons.forEach(btn => {
        if (btn.textContent.includes('Focus')) {
            btn.addEventListener('click', () => {
                prefButtons.forEach(b => {
                    if (b.textContent.includes('Focus')) {
                        b.classList.remove('bg-primary', 'text-white');
                        b.classList.add('hover:bg-primary', 'hover:text-white', 'transition-all');
                    }
                });
                btn.classList.add('bg-primary', 'text-white');
                btn.classList.remove('hover:bg-primary', 'hover:text-white', 'transition-all');
            });
        }
    });

    const authForm = document.querySelector('form');
    if (authForm) {
        authForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const isSignupPage = window.location.pathname.includes('signup') || window.location.pathname.includes('register');
            const isLoginPage = window.location.pathname.includes('login') || window.location.pathname.includes('signin');
            
            if (isLoginPage) {
                const emailInput = authForm.querySelector('input[type="email"]');
                const passwordInput = authForm.querySelector('input[type="password"]');
                
                if (emailInput && passwordInput) {
                    toggleLoading(true, "Authenticating Credentials...");
                    
                    try {
                        const res = await fetch(`${API_BASE_URL}/login`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ 
                                email: emailInput.value, 
                                password: passwordInput.value 
                            })
                        });

                        const data = await res.json();
                        
                        if (res.ok) {
                            localStorage.setItem('user', JSON.stringify(data.user));
                            if (data.token) localStorage.setItem('token', data.token);
                            toggleLoading(true, `Authenticated as ${data.user.role}. Redirecting...`);
                            setTimeout(() => {
                                const roleId = data.user.role_id;
                                if (roleId === 1) window.location.href = 'admin.html';
                                else if (roleId === 2) window.location.href = 'staff.html';
                                else if (roleId === 5) window.location.href = 'marketplace-admin.html';
                                else if (roleId === 3) window.location.href = 'employer-dashboard.html';
                                else window.location.href = 'index.html'; // candidate → normal dashboard
                            }, 1000);
                        } else {
                            toggleLoading(false);
                            alert('Login failed: ' + data.message);
                        }
                    } catch (error) {
                        console.error('Login Error:', error);
                        toggleLoading(false);
                        alert('Could not connect to authentication server. Please ensure the backend is running.');
                    }
                }
            } else if (isSignupPage) {
                const nameInput = authForm.querySelector('input[type="text"]');
                const domainSelect = authForm.querySelector('select');
                const emailInput = authForm.querySelector('input[type="email"]');
                const passwordInput = authForm.querySelector('input[type="password"]');
                const accountTypeRadio = authForm.querySelector('input[name="account_type"]:checked');
                
                let streamPref = "Jobs Focus";
                const selectedPrefBtn = Array.from(prefButtons).find(b => b.classList.contains('bg-primary') && b.textContent.includes('Focus'));
                if (selectedPrefBtn) {
                    streamPref = selectedPrefBtn.textContent.trim();
                }
                
                if (nameInput && emailInput && passwordInput) {
                    toggleLoading(true, "Registering Identity Stream...");
                    
                    try {
                        const res = await fetch(`${API_BASE_URL}/register`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                name: nameInput.value,
                                email: emailInput.value,
                                password: passwordInput.value,
                                role: accountTypeRadio ? accountTypeRadio.value : 'candidate',
                                domain_preference: domainSelect ? domainSelect.value : '',
                                stream_preference: streamPref
                            })
                        });
                        
                        const data = await res.json();
                        if (res.ok) {
                            localStorage.setItem('user', JSON.stringify(data.user));
                            if (data.token) localStorage.setItem('token', data.token);
                            toggleLoading(true, "Profile Deployed. Redirecting...");
                            setTimeout(() => { 
                                if (data.user && data.user.role_id === 3) {
                                    window.location.href = 'employer-dashboard.html';
                                } else {
                                    window.location.href = 'index.html'; 
                                }
                            }, 1000);
                        } else {
                            toggleLoading(false);
                            alert('Registration failed: ' + data.message);
                        }
                    } catch (error) {
                        console.error('Registration Error:', error);
                        toggleLoading(false);
                        alert('Could not connect to authentication server. Please ensure the backend is running.');
                    }
                }
            } else {
                toggleLoading(true, "Processing...");
                setTimeout(() => { window.location.href = 'index.html'; }, 1500);
            }
        });
    }

    // Handle window resize to re-render Google button (width might change)
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            initGoogleAuth();
        }, 250);
    });
});


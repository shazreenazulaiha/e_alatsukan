/**
 * Profile Manager for E-AlatSukan
 * Handles user profile, auth, online status heartbeat & last-active tracking
 */

const PROFILE_KEY = 'e_alatsukan_user_profile';

function getProfile() {
    const saved = localStorage.getItem(PROFILE_KEY);
    return saved ? JSON.parse(saved) : null;
}

function saveProfile(data) {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(data));
    if (!window.location.pathname.includes('login.html')) updateHeaderUI();
}

function updateHeaderUI() {
    const profile = getProfile();
    if (!profile) return;
    document.querySelectorAll('.user-profile span').forEach(el => el.innerText = profile.name);
    document.querySelectorAll('.user-profile img').forEach(img => {
        img.src = profile.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&background=random`;
        img.alt = profile.name;
    });
}

function logout() {
    const profile = getProfile();
    if (profile) {
        const username = profile.username || profile.name.toLowerCase().replace(/\s+/g,'.');
        if (typeof DataService !== 'undefined') {
            DataService.clearOnlineStatus(username);
            DataService.logLogin(profile.name, profile.role, 'Log Keluar');
            DataService.logActivity('Log Keluar', `${profile.name} telah log keluar`, 'warning', profile.name);
        }
    }
    localStorage.removeItem(PROFILE_KEY);
    window.location.href = 'login.html';
}

function enforceAuth() {
    const profile    = getProfile();
    const isLoginPg  = window.location.pathname.includes('login.html');
    const isDaftarPg = window.location.pathname.includes('daftar.html');
    
    if (!profile) {
        if (!isLoginPg && !isDaftarPg) {
            window.location.href = 'login.html';
        }
    } else {
        const isBorrower = profile.role === 'Peminjam';
        const isIndexPg  = window.location.pathname.includes('index.html') || 
                           window.location.pathname.endsWith('e_alatsukan_files/') || 
                           window.location.pathname.endsWith('e_alatsukan_files');
        const isBorrowerPg = window.location.pathname.includes('dashboard_peminjam.html');
        
        if (isLoginPg || isDaftarPg) {
            window.location.href = isBorrower ? 'dashboard_peminjam.html' : 'index.html';
        } else if (isBorrower && isIndexPg) {
            window.location.href = 'dashboard_peminjam.html';
        } else if (!isBorrower && isBorrowerPg) {
            window.location.href = 'index.html';
        }
    }
}

// ── Online Status Heartbeat ────────────────────────────────────────
function _pingOnline() {
    const profile = getProfile();
    if (!profile || window.location.pathname.includes('login.html') || window.location.pathname.includes('daftar.html')) return;
    if (typeof DataService === 'undefined') return;
    const username = profile.username || profile.name.toLowerCase().replace(/\s+/g,'.');
    DataService.setOnlineStatus(username, profile.name, profile.role);
}

// ── Auto-init ──────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    enforceAuth();
    if (!window.location.pathname.includes('login.html') && !window.location.pathname.includes('daftar.html')) {
        updateHeaderUI();
        _pingOnline();                            // mark online on page load
        setInterval(_pingOnline, 2 * 60 * 1000); // heartbeat every 2 min
        document.addEventListener('click',      _pingOnline, { passive: true });
        document.addEventListener('keydown',    _pingOnline, { passive: true });
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) _pingOnline();
        });
    }
});

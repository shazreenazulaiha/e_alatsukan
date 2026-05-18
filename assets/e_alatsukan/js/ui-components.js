/**
 * UI Components for E-AlatSukan
 * Handles dynamic rendering of Sidebar, Topbar and Common Modals
 */

const UI = {
    /**
     * Render the Sidebar into the #sidebar placeholder
     */
    renderSidebar: function() {
        const sidebarContainer = document.getElementById('sidebar');
        if (!sidebarContainer) return;

        const currentPath = window.location.pathname.split('/').pop() || 'index.html';
        const profile = typeof getProfile === 'function' ? getProfile() : null;
        let dashboardHref = 'dashboard_peminjam.html';
        
        if (profile && profile.role === 'Admin') {
            dashboardHref = 'index.html';
        }

        let menuItems = [
            { name: 'Papan Pemuka', icon: 'fas fa-home', href: dashboardHref },
            { name: 'Katalog Alatan', icon: 'fas fa-th-list', href: 'katalog.html' },
            { name: 'Tempahan Saya', icon: 'fas fa-clipboard-list', href: 'tempahan_saya.html' },
            { name: 'Kalendar Tempahan', icon: 'fas fa-calendar-alt', href: 'kalendar.html' }
        ];

        if (profile && profile.role === 'Admin') {
            menuItems = menuItems.concat([
                { type: 'divider' },
                { type: 'header', text: 'ADMIN SAHAJA' },
                { name: 'Urus Pengguna', icon: 'fas fa-users-cog', href: 'urus_pengguna.html' },
                { name: 'Urus Inventori', icon: 'fas fa-boxes', href: 'urus_inventori.html' },
                { name: 'Kelulusan Tempahan', icon: 'fas fa-check-circle', href: 'kelulusan_tempahan.html' },
                { name: 'Laporan Tempahan', icon: 'fas fa-chart-bar', href: 'laporan.html' },
                { name: 'Aktiviti Sistem', icon: 'fas fa-history', href: 'aktiviti_sistem.html' }
            ]);
        }

        let html = `
            <div class="sidebar-brand">
                <h3><i class="fas fa-volleyball-ball text-primary me-2"></i>E-AlatSukan</h3>
            </div>
            <div class="sidebar-nav">
                <ul>
        `;

        menuItems.forEach(item => {
            if (item.type === 'divider') {
                html += `<hr>`;
            } else if (item.type === 'header') {
                html += `<li class="nav-small-cap text-muted ms-3 mt-3 mb-2" style="font-size:0.8rem; font-weight:600;">${item.text}</li>`;
            } else {
                const isActive = (item.href === currentPath) ? 'active' : '';
                html += `
                    <li>
                        <a href="${item.href}" class="${isActive}">
                            <i class="${item.icon}"></i> ${item.name}
                        </a>
                    </li>
                `;
            }
        });

        html += `
                </ul>
            </div>
        `;

        sidebarContainer.innerHTML = html;
    },

    /**
     * Render the Topbar into the .topbar placeholder
     */
    renderTopbar: function(title = "Sistem Tempahan Alat Sukan") {
        const topbarContainer = document.querySelector('.topbar');
        if (!topbarContainer) return;

        // Get profile data
        const userProfile = typeof getProfile === 'function' ? getProfile() : null;
        if (!userProfile) return;

        topbarContainer.innerHTML = `
            <div class="d-flex align-items-center">
                <i class="fas fa-bars nav-toggler" id="sidebarToggle"></i>
                <h4 class="mb-0 ms-3 d-none d-md-block">${title}</h4>
            </div>
            <div class="d-flex align-items-center gap-3">
                <!-- Theme Toggle -->
                <button class="theme-toggle" id="themeToggle" title="Tukar Tema">
                    <i class="fas fa-moon"></i>
                </button>

                ${userProfile.role === 'Admin' ? `
                <!-- Notification Bell -->
                <div class="dropdown">
                    <div class="nav-icon" data-bs-toggle="dropdown" aria-expanded="false" id="notifBell">
                        <i class="fas fa-bell"></i>
                        <span class="badge bg-danger rounded-pill d-none" id="notifCount">0</span>
                    </div>
                    <div class="dropdown-menu dropdown-menu-end notif-dropdown shadow">
                        <div class="notif-header">
                            <h6 class="mb-0">Notifikasi</h6>
                            <button class="btn btn-sm text-white p-0" onclick="markAllAsRead()">Tanda Baca Semua</button>
                        </div>
                        <div class="notif-body" id="notifList">
                            <!-- Notifications load here -->
                        </div>
                        <div class="notif-footer">
                            <button class="btn btn-sm text-primary w-100" onclick="clearNotifications()">Padam Semua</button>
                        </div>
                    </div>
                </div>
                ` : ''}

                <div class="user-profile dropdown">
                    <a href="#" class="text-white text-decoration-none dropdown-toggle" data-bs-toggle="dropdown">
                        <img src="${userProfile.avatar}" alt="user">
                        <span class="ms-2 d-none d-md-inline">${userProfile.name}</span>
                    </a>
                    <ul class="dropdown-menu dropdown-menu-end shadow">
                        <li><a class="dropdown-item" href="profil.html"><i class="fas fa-user me-2"></i> Profil</a></li>
                        <li><hr class="dropdown-divider"></li>
                        <li><a class="dropdown-item text-danger" href="#" data-bs-toggle="modal" data-bs-target="#logoutModal"><i class="fas fa-sign-out-alt me-2"></i> Log Keluar</a></li>
                    </ul>
                </div>
            </div>
        `;

        // Re-attach sidebar toggle event
        const toggleBtn = document.getElementById('sidebarToggle');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', function () {
                const sidebar = document.getElementById('sidebar');
                if (sidebar) sidebar.classList.toggle('show');
            });
        }

        // Initialize Theme Toggle Logic
        this.initTheme();
    },

    /**
     * Initialize Theme Toggle Logic
     */
    initTheme: function() {
        const themeToggle = document.getElementById('themeToggle');
        if (!themeToggle) return;

        const currentTheme = localStorage.getItem('e_alatsukan_theme') || 'light';
        document.documentElement.setAttribute('data-theme', currentTheme);
        
        const icon = themeToggle.querySelector('i');
        icon.className = `fas ${currentTheme === 'dark' ? 'fa-sun' : 'fa-moon'}`;

        themeToggle.addEventListener('click', () => {
            const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
            const newTheme = isDark ? 'light' : 'dark';
            
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('e_alatsukan_theme', newTheme);
            
            icon.className = `fas ${newTheme === 'dark' ? 'fa-sun' : 'fa-moon'}`;
            
            if (typeof showToast === 'function') {
                showToast(`Tema ${newTheme === 'dark' ? 'Gelap' : 'Cerah'} diaktifkan`, 'info');
            }
        });
    },

    /**
     * Render common modals like Logout Modal
     */
    renderModals: function() {
        if (document.getElementById('logoutModal')) return;

        const modalHtml = `
            <div class="modal fade" id="logoutModal" tabindex="-1" aria-hidden="true">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content">
                        <div class="modal-header bg-danger text-white">
                            <h5 class="modal-title"><i class="fas fa-sign-out-alt me-2"></i>Pengesahan Log Keluar</h5>
                            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div class="modal-body text-center py-4">
                            <p class="mb-0 fs-5">Adakah anda pasti untuk log keluar?</p>
                        </div>
                        <div class="modal-footer justify-content-center border-top-0">
                            <button type="button" class="btn btn-secondary px-4" data-bs-dismiss="modal">Batal</button>
                            <button type="button" class="btn btn-danger px-4" onclick="logout()">Ya, Log Keluar</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
    },

    /**
     * Initialize all UI components
     */
    init: function(title) {
        this.renderSidebar();
        this.renderTopbar(title);
        this.renderModals();
    }
};

// Auto-init on load if not explicitly called
document.addEventListener('DOMContentLoaded', () => {
    // If we want to auto-init, we can do it here. 
    // But some pages might need custom titles.
});

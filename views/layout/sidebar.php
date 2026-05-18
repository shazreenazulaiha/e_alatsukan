        <!-- Sidebar -->
        <aside class="sidebar" id="sidebar">
            <div class="sidebar-brand">
                <h3><i class="fas fa-volleyball-ball text-primary me-2"></i>E-AlatSukan</h3>
            </div>
            <div class="sidebar-nav">
                <ul>
                    <li>
                        <a href="<?= base_url('e_alatsukan') ?>" class="<?= ($this->uri->segment(2) == '' || $this->uri->segment(2) == 'index') ? 'active' : '' ?>">
                            <i class="fas fa-home"></i> Papan Pemuka
                        </a>
                    </li>
                    <li>
                        <a href="<?= base_url('e_alatsukan/katalog') ?>" class="<?= ($this->uri->segment(2) == 'katalog') ? 'active' : '' ?>">
                            <i class="fas fa-th-list"></i> Katalog Alatan
                        </a>
                    </li>
                    <li>
                        <a href="<?= base_url('e_alatsukan/tempahan') ?>" class="<?= ($this->uri->segment(2) == 'tempahan') ? 'active' : '' ?>">
                            <i class="fas fa-clipboard-list"></i> Tempahan Saya
                        </a>
                    </li>
                    <hr>
                    <!-- Admin Menu (Demo purpose) -->
                    <li class="nav-small-cap text-muted ms-3 mt-3 mb-2" style="font-size:0.8rem; font-weight:600;">ADMIN SAHAJA</li>
                    <li>
                        <a href="<?= base_url('e_alatsukan/admin_inventori') ?>" class="<?= ($this->uri->segment(2) == 'admin_inventori') ? 'active' : '' ?>">
                            <i class="fas fa-boxes"></i> Urus Inventori
                        </a>
                    </li>
                    <li>
                        <a href="<?= base_url('e_alatsukan/admin_kelulusan') ?>" class="<?= ($this->uri->segment(2) == 'admin_kelulusan') ? 'active' : '' ?>">
                            <i class="fas fa-check-circle"></i> Kelulusan Tempahan
                        </a>
                    </li>
                </ul>
            </div>
        </aside>

        <!-- Page Wrapper -->
        <div class="page-wrapper">
            <!-- Topbar -->
            <header class="topbar">
                <div class="d-flex align-items-center">
                    <i class="fas fa-bars nav-toggler" id="sidebarToggle"></i>
                    <h4 class="mb-0 ms-3 d-none d-md-block">Sistem Tempahan Alat Sukan</h4>
                </div>
                <div class="user-profile dropdown">
                    <a href="#" class="text-white text-decoration-none dropdown-toggle" data-bs-toggle="dropdown">
                        <img src="https://ui-avatars.com/api/?name=Ahmad+Ali&background=random" alt="user">
                        <span class="ms-2 d-none d-md-inline">Ahmad Ali</span>
                    </a>
                    <ul class="dropdown-menu dropdown-menu-end shadow">
                        <li><a class="dropdown-item" href="#"><i class="fas fa-user me-2"></i> Profil</a></li>
                        <li><hr class="dropdown-divider"></li>
                        <li><a class="dropdown-item text-danger" href="#"><i class="fas fa-sign-out-alt me-2"></i> Log Keluar</a></li>
                    </ul>
                </div>
            </header>
            
            <!-- Main Content -->
            <div class="container-fluid">

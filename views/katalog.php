<div class="d-flex justify-content-between align-items-center mb-4">
    <h3 class="page-title mb-0">Katalog Alat Sukan</h3>
    <div class="input-group w-25">
        <input type="text" class="form-control" placeholder="Cari alatan...">
        <button class="btn btn-primary" type="button"><i class="fas fa-search"></i></button>
    </div>
</div>

<div class="row">
    <!-- Item 1 -->
    <div class="col-md-4 col-sm-6 mb-4">
        <div class="card item-card h-100">
            <span class="badge bg-success">Tersedia (10)</span>
            <img src="<?= base_url('assets/e_alatsukan/images/bola_sepak.jpg') ?>" class="card-img-top" alt="Bola Sepak">
            <div class="card-body d-flex flex-column">
                <h5 class="card-title">Bola Sepak (Nike)</h5>
                <p class="card-text text-muted small">Kategori: Padang | Keadaan: Baik</p>
                <div class="mt-auto">
                    <a href="<?= base_url('e_alatsukan/tempah/1') ?>" class="btn btn-outline-primary w-100"><i class="fas fa-calendar-plus me-1"></i> Tempah Sekarang</a>
                </div>
            </div>
        </div>
    </div>
    
    <!-- Item 2 -->
    <div class="col-md-4 col-sm-6 mb-4">
        <div class="card item-card h-100">
            <span class="badge bg-warning text-dark">Tinggal Sedikit (2)</span>
           <img src="<?= base_url('assets/e_alatsukan/images/raket.png') ?>" class="card-img-top" alt="Raket Badminton">
            <div class="card-body d-flex flex-column">
                <h5 class="card-title">Raket Badminton (Yonex)</h5>
                <p class="card-text text-muted small">Kategori: Gelanggang | Keadaan: Baru</p>
                <div class="mt-auto">
                    <a href="<?= base_url('e_alatsukan/tempah/2') ?>" class="btn btn-outline-primary w-100"><i class="fas fa-calendar-plus me-1"></i> Tempah Sekarang</a>
                </div>
            </div>
        </div>
    </div>
    
    <!-- Item 3 -->
    <div class="col-md-4 col-sm-6 mb-4">
        <div class="card item-card h-100">
            <span class="badge bg-danger">Kehabisan Stok</span>
            <img src="<?= base_url('assets/e_alatsukan/images/bola_keranjang.jpg') ?>" class="card-img-top" alt="Bola Keranjang">
            <div class="card-body d-flex flex-column">
                <h5 class="card-title">Bola Keranjang (Spalding)</h5>
                <p class="card-text text-muted small">Kategori: Gelanggang | Keadaan: Baik</p>
                <div class="mt-auto">
                    <button class="btn btn-secondary w-100" disabled><i class="fas fa-times-circle me-1"></i> Tidak Tersedia</button>
                </div>
            </div>
        </div>
    </div>
</div>

<script>
    // Search Functionality
    document.addEventListener('DOMContentLoaded', function() {
        const searchInput = document.querySelector('.input-group input');
        const searchBtn = document.querySelector('.input-group .btn-primary');
        
        if(searchInput && searchBtn) {
            function filterKatalog() {
                const query = searchInput.value.toLowerCase();
                const items = document.querySelectorAll('.item-card');
                
                items.forEach(item => {
                    const title = item.querySelector('.card-title').innerText.toLowerCase();
                    const category = item.querySelector('.card-text').innerText.toLowerCase();
                    
                    if (title.includes(query) || category.includes(query)) {
                        item.parentElement.style.display = 'block';
                    } else {
                        item.parentElement.style.display = 'none';
                    }
                });
            }

            searchBtn.addEventListener('click', filterKatalog);
            searchInput.addEventListener('keyup', filterKatalog);
        }
    });
</script>

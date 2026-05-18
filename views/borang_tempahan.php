<div class="row justify-content-center">
    <div class="col-lg-8">
        <div class="card">
            <div class="card-header bg-primary text-white p-3 rounded-top">
                <h4 class="mb-0"><i class="fas fa-edit me-2"></i> Borang Tempahan Alat Sukan</h4>
            </div>
            <div class="card-body p-4">
                <form action="<?= base_url('e_alatsukan/simpan_tempahan') ?>" method="POST">
                    
                    <div class="mb-4 text-center">
                        <img src="https://images.unsplash.com/photo-1614632537190-23e4146777db?ixlib=rb-4.0.3&w=200&q=80" class="rounded img-thumbnail mb-2" alt="Alatan">
                        <h5 class="text-primary">Bola Sepak (Nike)</h5>
                        <span class="badge bg-success">Stok Sedia Ada: 10</span>
                    </div>

                    <div class="row mb-3">
                        <div class="col-md-6">
                            <label class="form-label fw-bold">Tarikh Mula Pinjam <span class="text-danger">*</span></label>
                            <input type="date" name="tarikh_pinjam" class="form-control" required>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-bold">Tarikh Dijangka Pulang <span class="text-danger">*</span></label>
                            <input type="date" name="tarikh_pulang" class="form-control" required>
                        </div>
                    </div>

                    <div class="mb-3">
                        <label class="form-label fw-bold">Kuantiti <span class="text-danger">*</span></label>
                        <input type="number" name="kuantiti" class="form-control" min="1" max="10" value="1" required>
                        <small class="text-muted">Maksimum kuantiti yang boleh dipinjam bergantung kepada stok sedia ada.</small>
                    </div>

                    <div class="mb-4">
                        <label class="form-label fw-bold">Tujuan Pinjaman <span class="text-danger">*</span></label>
                        <textarea name="tujuan" class="form-control" rows="3" placeholder="Sila nyatakan tujuan peminjaman (Contoh: Sukan Antara Fakulti, Latihan Pasukan...)" required></textarea>
                    </div>

                    <div class="d-flex justify-content-between">
                        <a href="<?= base_url('e_alatsukan/katalog') ?>" class="btn btn-outline-secondary">
                            <i class="fas fa-arrow-left me-1"></i> Kembali ke Katalog
                        </a>
                        <button type="submit" class="btn btn-primary">
                            Hantar Permohonan <i class="fas fa-paper-plane ms-1"></i>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</div>

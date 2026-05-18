/**
 * Pagination Utility for E-AlatSukan
 * Usage:
 *   const pg = new Paginator(data, 5, renderFn, '#myPagination');
 *   pg.render();
 */
class Paginator {
    /**
     * @param {Array}    data           - Full dataset array
     * @param {number}   perPage        - Rows per page
     * @param {Function} renderFn       - fn(pageData) called to render current page rows
     * @param {string}   paginationId   - ID of the <nav> element to inject controls into
     */
    constructor(data, perPage, renderFn, paginationId) {
        this.data         = data;
        this.perPage      = perPage;
        this.renderFn     = renderFn;
        this.paginationId = paginationId;
        this.currentPage  = 1;
    }

    get totalPages() {
        return Math.max(1, Math.ceil(this.data.length / this.perPage));
    }

    get currentData() {
        const start = (this.currentPage - 1) * this.perPage;
        return this.data.slice(start, start + this.perPage);
    }

    /** Update dataset (e.g. after filter) and reset to page 1 */
    setData(data) {
        this.data        = data;
        this.currentPage = 1;
    }

    goTo(page) {
        if (page < 1 || page > this.totalPages) return;
        this.currentPage = page;
        this.render();
    }

    render() {
        // Render table rows for current page
        this.renderFn(this.currentData);

        // Build pagination controls
        const nav = document.getElementById(this.paginationId);
        if (!nav) return;

        const total = this.totalPages;
        const cur   = this.currentPage;
        const start = (cur - 1) * this.perPage + 1;
        const end   = Math.min(cur * this.perPage, this.data.length);

        let pages = '';
        // Show at most 5 page buttons
        let startPage = Math.max(1, cur - 2);
        let endPage   = Math.min(total, startPage + 4);
        if (endPage - startPage < 4) startPage = Math.max(1, endPage - 4);

        for (let i = startPage; i <= endPage; i++) {
            pages += `<li class="page-item ${i === cur ? 'active' : ''}">
                <button class="page-link pg-btn" data-page="${i}">${i}</button>
            </li>`;
        }

        nav.innerHTML = `
            <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-3">
                <small class="text-muted">
                    Papar <strong>${this.data.length > 0 ? start : 0}–${end}</strong>
                    daripada <strong>${this.data.length}</strong> rekod
                </small>
                <ul class="pagination pagination-sm mb-0">
                    <li class="page-item ${cur === 1 ? 'disabled' : ''}">
                        <button class="page-link pg-btn" data-page="${cur - 1}">&laquo;</button>
                    </li>
                    ${pages}
                    <li class="page-item ${cur === total ? 'disabled' : ''}">
                        <button class="page-link pg-btn" data-page="${cur + 1}">&raquo;</button>
                    </li>
                </ul>
            </div>`;

        // Attach click handlers
        nav.querySelectorAll('.pg-btn').forEach(btn => {
            btn.addEventListener('click', () => this.goTo(parseInt(btn.dataset.page)));
        });
    }
}

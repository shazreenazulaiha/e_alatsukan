/**
 * Data Service for E-AlatSukan
 * Fully integrated with MySQL via api.php
 */

const DataService = {
    // API Endpoint
    API_URL: 'api.php',

    // Helper untuk panggilan API
    async _fetchAPI(action, data = null) {
        try {
            const options = {
                method: data ? 'POST' : 'GET',
            };
            
            let url = `${this.API_URL}?action=${action}`;
            
            if (data) {
                options.headers = { 'Content-Type': 'application/json' };
                options.body = JSON.stringify(data);
            }
            
            const response = await fetch(url, options);
            const result = await response.json();
            
            if (result.error) {
                console.error(`API Error (${action}):`, result.error);
                return null;
            }
            return result;
        } catch (error) {
            console.error(`Fetch Error (${action}):`, error);
            return null;
        }
    },

    // ══ INVENTORY ══════════════════════════════════════════════════
    getInventory: async function() { 
        return (await this._fetchAPI('getInventory')) || [];
    },

    addInventory: async function(item) {
        const result = await this._fetchAPI('addInventory', item);
        const p = typeof getProfile === 'function' ? getProfile() : null;
        await this.logActivity('Tambah Inventori', `${p ? p.name : 'Admin'} menambah alatan: ${item.name}`, 'success', p ? p.name : 'Admin');
        return result || { success: false };
    },

    updateInventory: async function(id, data) {
        data.id = id;
        const result = await this._fetchAPI('updateInventory', data);
        const p = typeof getProfile === 'function' ? getProfile() : null;
        await this.logActivity('Kemaskini Inventori', `${p ? p.name : 'Admin'} mengemaskini alatan ID: ${id}`, 'info', p ? p.name : 'Admin');
        return result || { success: false };
    },

    deleteInventory: async function(id) {
        const result = await this._fetchAPI('deleteInventory', { id });
        const p = typeof getProfile === 'function' ? getProfile() : null;
        await this.logActivity('Padam Inventori', `${p ? p.name : 'Admin'} memadam alatan: ${id}`, 'danger', p ? p.name : 'Admin');
        return result || { success: false };
    },

    // ══ BOOKINGS ═══════════════════════════════════════════════════
    getBookings: async function() { 
        return (await this._fetchAPI('getBookings')) || []; 
    },

    addBooking: async function(bookingData) {
        const result = await this._fetchAPI('addBooking', bookingData);
        const p = typeof getProfile === 'function' ? getProfile() : null;
        if (p) await this.logActivity('Tempahan Baru', `${p.name} membuat tempahan baru`, 'info', p.name);
        return result || { success: false };
    },

    updateBookingStatus: async function(bookingId, newStatus, adminName = 'Admin') {
        const result = await this._fetchAPI('updateBookingStatus', { bookingId, newStatus, adminName });
        let t = 'info';
        if (newStatus === 'Approved') t = 'success';
        if (newStatus === 'Rejected') t = 'danger';
        if (newStatus === 'Returned') t = 'primary';
        await this.logActivity('Status Tempahan', `${adminName} menukar ${bookingId} → ${newStatus}`, t, adminName);
        return result || { success: false };
    },

    deleteBooking: async function(bookingId) {
        const result = await this._fetchAPI('deleteBooking', { bookingId });
        const p = typeof getProfile === 'function' ? getProfile() : null;
        const a = p ? p.name : 'Pengguna';
        await this.logActivity('Padam Tempahan', `${a} memadam tempahan ${bookingId}`, 'danger', a);
        return result || { success: false };
    },

    // ══ USERS ══════════════════════════════════════════════════════
    getUsers: async function() { 
        return (await this._fetchAPI('getUsers')) || []; 
    },

    addUser: async function(userData) {
        const result = await this._fetchAPI('addUser', userData);
        const p = typeof getProfile === 'function' ? getProfile() : null;
        await this.logActivity('Tambah Pengguna', `${p ? p.name : 'Admin'} menambah pengguna: ${userData.name}`, 'success', p ? p.name : 'Admin');
        return result || { success: false };
    },

    updateUser: async function(userId, userData) {
        userData.id = userId;
        const result = await this._fetchAPI('updateUser', userData);
        const p = typeof getProfile === 'function' ? getProfile() : null;
        await this.logActivity('Kemaskini Pengguna', `${p ? p.name : 'Admin'} mengemaskini pengguna ID: ${userId}`, 'info', p ? p.name : 'Admin');
        return result || { success: false };
    },

    deleteUser: async function(userId) {
        const result = await this._fetchAPI('deleteUser', { id: userId });
        const p = typeof getProfile === 'function' ? getProfile() : null;
        await this.logActivity('Padam Pengguna', `${p ? p.name : 'Admin'} memadam pengguna: ${userId}`, 'danger', p ? p.name : 'Admin');
        return result || { success: false };
    },

    // ══ STATS ══════════════════════════════════════════════════════
    getStats: async function() {
        const inv = await this.getInventory();
        const bk  = await this.getBookings();
        return {
            totalItems:       inv.length,
            activeBookings:   bk.filter(b => b.status === 'Approved').length,
            pendingApprovals: bk.filter(b => b.status === 'Pending').length,
            overdueReturns:   bk.filter(b => b.status === 'Rejected' || b.status === 'Cancelled').length,
            returned:         bk.filter(b => b.status === 'Returned').length,
            totalBookings:    bk.length
        };
    },

    // ══ ACTIVITY LOG ═══════════════════════════════════════════════
    getActivityLogs: async function() { 
        return (await this._fetchAPI('getActivityLogs')) || []; 
    },

    logActivity: async function(action, desc, type = 'info', user = 'Sistem') {
        return await this._fetchAPI('logActivity', { action, desc, type, user }) || { success: false };
    },

    // ══ LOGIN HISTORY ══════════════════════════════════════════════
    getLoginHistory: async function() { 
        return (await this._fetchAPI('getLoginHistory')) || []; 
    },

    logLogin: async function(name, role, status) {
        return await this._fetchAPI('logLogin', { name, status }) || { success: false };
    },

    // ══ ONLINE / OFFLINE TRACKING ══════════════════════════════════
    // Online tracking is kept in localStorage/session as it's purely ephemeral state for the active tab
    setOnlineStatus: function(username, name, role) {
        try {
            const data = JSON.parse(localStorage.getItem('e_alatsukan_online_users')) || {};
            data[username] = { name, role, lastActive: new Date().toISOString(), status: 'online' };
            localStorage.setItem('e_alatsukan_online_users', JSON.stringify(data));
        } catch (e) {}
    },

    clearOnlineStatus: function(username) {
        try {
            const data = JSON.parse(localStorage.getItem('e_alatsukan_online_users')) || {};
            if(data[username]) { 
                data[username].status = 'offline'; 
                data[username].lastActive = new Date().toISOString(); 
            }
            localStorage.setItem('e_alatsukan_online_users', JSON.stringify(data));
        } catch (e) {}
    },

    getOnlineStatuses: function() {
        try {
            const data = JSON.parse(localStorage.getItem('e_alatsukan_online_users')) || {};
            const fiveMin = Date.now() - 5 * 60 * 1000;
            return Object.entries(data).map(([username, info]) => ({
                username,
                name:       info.name,
                role:       info.role,
                lastActive: info.lastActive,
                isOnline:   info.status === 'online' && info.lastActive && new Date(info.lastActive).getTime() > fiveMin
            })).sort((a,b)=> (b.isOnline ? 1 : 0) - (a.isOnline ? 1 : 0));
        } catch { return []; }
    }
};

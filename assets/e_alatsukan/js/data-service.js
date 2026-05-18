/**
 * Data Service for E-AlatSukan
 * Fully client-side mock database simulated via localStorage
 * Bypasses all server dependencies so it can run static in GitHub Pages
 */

const DataService = {
    // API Endpoint (kept for compatibility, not used for actual fetching)
    API_URL: 'api.php',

    // Helper untuk database localStorage
    _getStorage(key, defaultData = []) {
        let val = localStorage.getItem(key);
        if (!val) {
            localStorage.setItem(key, JSON.stringify(defaultData));
            return defaultData;
        }
        try {
            return JSON.parse(val);
        } catch(e) {
            return defaultData;
        }
    },

    _setStorage(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    },

    // Seed initial data if empty
    _initDB() {
        // Users
        this._getStorage('e_alatsukan_users', [
            { id: 1, username: 'admin', password: 'password', name: 'Admin Sistem', role: 'Admin', avatar: '', status: 'Aktif', email: 'admin@example.com' },
            { id: 2, username: 'pelajar', password: 'password', name: 'rere', role: 'Peminjam', avatar: '', status: 'Aktif', email: 'pelajar@example.com' }
        ]);

        // Inventory
        this._getStorage('e_alatsukan_inventory', [
            { id: 'INV-001', name: 'Bola Sepak (Nike)', category: 'Bola', totalStock: 15, available: 12, location: 'Stor Sukan A', image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=400&q=80', status: 'Aktif' },
            { id: 'INV-002', name: 'Raket Badminton (Yonex)', category: 'Badminton', totalStock: 20, available: 18, location: 'Stor Sukan B', image: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=400&q=80', status: 'Aktif' },
            { id: 'INV-003', name: 'Bola Ping Pong (DHS)', category: 'Ping Pong', totalStock: 50, available: 45, location: 'Stor Sukan A', image: 'https://images.unsplash.com/photo-1534158914592-062992fbe900?w=400&q=80', status: 'Aktif' },
            { id: 'INV-004', name: 'Bulatan Bola Jaring', category: 'Bola Jaring', totalStock: 10, available: 10, location: 'Stor Sukan B', image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=400&q=80', status: 'Aktif' },
            { id: 'INV-005', name: 'Kayu Hoki (Grays)', category: 'Hoki', totalStock: 8, available: 8, location: 'Stor Sukan A', image: 'https://images.unsplash.com/photo-1580748141549-71748d60bdc5?w=400&q=80', status: 'Aktif' }
        ]);

        // Bookings
        this._getStorage('e_alatsukan_bookings', [
            { id: 'BK-1001', userId: 'pelajar', user: 'rere', item: 'Bola Sepak (Nike)', itemId: 'INV-001', kuantiti: 2, tarikh_pinjam: '2026-05-18', tarikh_pulang: '2026-05-22', tujuan: 'Latihan Bola Sepak Fakulti', status: 'Pending', admin: null, timestamp: new Date(Date.now() - 2*3600*1000).toISOString() },
            { id: 'BK-1002', userId: 'pelajar', user: 'rere', item: 'Raket Badminton (Yonex)', itemId: 'INV-002', kuantiti: 1, tarikh_pinjam: '2026-05-15', tarikh_pulang: '2026-05-17', tujuan: 'Perlawanan Badminton Riadah', status: 'Approved', admin: 'Admin Sistem', timestamp: new Date(Date.now() - 24*3600*1000).toISOString() }
        ]);

        // Activity Logs
        this._getStorage('e_alatsukan_activity_logs', [
            { id: 1, action: 'Sistem Dimulakan', desc: 'Sistem Tempahan E-AlatSukan berjaya diaktifkan', type: 'success', user: 'Sistem', time: new Date(Date.now() - 48*3600*1000).toISOString() }
        ]);

        // Login History
        this._getStorage('e_alatsukan_login_history', [
            { id: 1, name: 'admin', role: 'Admin', ip: '127.0.0.1', device: 'Chrome', status: 'Berjaya', time: new Date(Date.now() - 24*3600*1000).toISOString() }
        ]);
    },

    // Mock API Fetcher Router
    async _fetchAPI(action, data = null) {
        this._initDB();

        // Simulate 200ms latency for beautiful realistic async/await UI loading transitions
        await new Promise(resolve => setTimeout(resolve, 200));

        switch (action) {
            // ══ USERS ══════════════════════════════════════════════════════
            case 'getUsers': {
                const users = this._getStorage('e_alatsukan_users');
                return users.map(u => ({
                    id: u.id,
                    username: u.username,
                    name: u.name,
                    role: u.role,
                    avatar: u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=random`,
                    status: 'Aktif',
                    email: u.email || `${u.username}@example.com`
                }));
            }
            case 'addUser': {
                const users = this._getStorage('e_alatsukan_users');
                
                // Check unique username
                if (users.some(u => u.username.toLowerCase() === data.username.toLowerCase())) {
                    return { success: false, error: "Username sudah wujud." };
                }

                const newId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
                const newUser = {
                    id: newId,
                    username: data.username,
                    password: data.password || 'password',
                    name: data.name,
                    role: data.role || 'Peminjam',
                    avatar: '',
                    status: 'Aktif',
                    email: `${data.username}@example.com`
                };
                users.push(newUser);
                this._setStorage('e_alatsukan_users', users);
                return { success: true, id: newId };
            }
            case 'loginUser': {
                const users = this._getStorage('e_alatsukan_users');
                const user = users.find(u => u.username.toLowerCase() === data.username.toLowerCase());
                if (user) {
                    if (user.password === data.password) {
                        const profile = { ...user };
                        delete profile.password;
                        profile.status = 'Aktif';
                        profile.avatar = profile.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&background=random`;
                        profile.email = profile.username + '@example.com';
                        return { success: true, profile };
                    } else {
                        return { success: false, error: "Kata laluan tidak sah." };
                    }
                } else {
                    return { success: false, error: "ID Pengguna tidak wujud atau belum didaftarkan." };
                }
            }
            case 'updateUser': {
                const users = this._getStorage('e_alatsukan_users');
                const idx = users.findIndex(u => u.id == data.id);
                if (idx !== -1) {
                    // Prevent username clash on update
                    if (users.some(u => u.id != data.id && u.username.toLowerCase() === data.username.toLowerCase())) {
                        return { success: false, error: "Username sudah digunakan." };
                    }
                    users[idx].name = data.name;
                    users[idx].role = data.role;
                    users[idx].username = data.username;
                    users[idx].email = `${data.username}@example.com`;
                    this._setStorage('e_alatsukan_users', users);
                    return { success: true };
                }
                return { success: false, error: 'Pengguna tidak dijumpai' };
            }
            case 'deleteUser': {
                const users = this._getStorage('e_alatsukan_users');
                const filtered = users.filter(u => u.id != data.id);
                this._setStorage('e_alatsukan_users', filtered);
                return { success: true };
            }

            // ══ INVENTORY ══════════════════════════════════════════════════
            case 'getInventory': {
                return this._getStorage('e_alatsukan_inventory');
            }
            case 'addInventory': {
                const inventory = this._getStorage('e_alatsukan_inventory');
                
                if (inventory.some(i => i.id.toUpperCase() === data.id.toUpperCase())) {
                    return { success: false, error: "ID Alatan sudah wujud." };
                }

                const newItem = {
                    id: data.id.toUpperCase(),
                    name: data.name,
                    category: data.category,
                    totalStock: parseInt(data.totalStock) || 0,
                    available: parseInt(data.available) || 0,
                    location: data.location || 'Stor Sukan',
                    image: data.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(data.name)}&background=random`,
                    status: 'Aktif'
                };
                inventory.push(newItem);
                this._setStorage('e_alatsukan_inventory', inventory);
                return { success: true };
            }
            case 'updateInventory': {
                const inventory = this._getStorage('e_alatsukan_inventory');
                const idx = inventory.findIndex(item => item.id === data.id);
                if (idx !== -1) {
                    inventory[idx] = {
                        ...inventory[idx],
                        name: data.name,
                        category: data.category,
                        totalStock: parseInt(data.totalStock) || 0,
                        available: parseInt(data.available) || 0,
                        location: data.location || 'Stor Sukan',
                        image: data.image || inventory[idx].image
                    };
                    this._setStorage('e_alatsukan_inventory', inventory);
                    return { success: true };
                }
                return { success: false, error: 'Alatan tidak dijumpai' };
            }
            case 'deleteInventory': {
                const inventory = this._getStorage('e_alatsukan_inventory');
                const filtered = inventory.filter(item => item.id !== data.id);
                this._setStorage('e_alatsukan_inventory', filtered);
                return { success: true };
            }

            // ══ BOOKINGS ═══════════════════════════════════════════════════
            case 'getBookings': {
                const bookings = this._getStorage('e_alatsukan_bookings');
                // Urutkan ikut tarikh permohonan terkini ke terlama
                return bookings.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
            }
            case 'addBooking': {
                const bookings = this._getStorage('e_alatsukan_bookings');
                const inventory = this._getStorage('e_alatsukan_inventory');
                
                const id = 'BK' + Math.floor(1000 + Math.random() * 9000);
                const itemId = data.itemId || (data.items && data.items[0] ? data.items[0].id : 'INV-001');
                const kuantiti = parseInt(data.kuantiti || (data.items && data.items[0] ? data.items[0].qty : 1)) || 1;
                
                const itemObj = inventory.find(i => i.id === itemId);
                const itemName = itemObj ? itemObj.name : 'Alatan Sukan';

                const newBooking = {
                    id: id,
                    userId: data.userId,
                    user: data.user || data.userId,
                    item: itemName,
                    itemId: itemId,
                    kuantiti: kuantiti,
                    tarikh_pinjam: data.date,
                    tarikh_pulang: data.returnDate,
                    tujuan: data.purpose,
                    status: 'Pending',
                    admin: null,
                    timestamp: new Date().toISOString()
                };

                // Deduct stock upon booking request
                if (itemObj) {
                    itemObj.available = Math.max(0, itemObj.available - kuantiti);
                    this._setStorage('e_alatsukan_inventory', inventory);
                }

                bookings.push(newBooking);
                this._setStorage('e_alatsukan_bookings', bookings);
                return { success: true, id: id };
            }
            case 'updateBookingStatus': {
                const bookings = this._getStorage('e_alatsukan_bookings');
                const inventory = this._getStorage('e_alatsukan_inventory');
                
                const idx = bookings.findIndex(b => b.id === data.bookingId);
                if (idx !== -1) {
                    const oldStatus = bookings[idx].status;
                    const newStatus = data.newStatus;
                    const invId = bookings[idx].itemId;
                    const qty = bookings[idx].kuantiti;
                    
                    bookings[idx].status = newStatus;
                    bookings[idx].admin = data.adminName || 'Admin';
                    this._setStorage('e_alatsukan_bookings', bookings);

                    const heldStates = ['Pending', 'Approved'];
                    const freeStates = ['Returned', 'Rejected', 'Cancelled'];
                    
                    const itemObj = inventory.find(i => i.id === invId);
                    if (itemObj) {
                        // If moving from holding stock to freeing stock
                        if (heldStates.includes(oldStatus) && freeStates.includes(newStatus)) {
                            itemObj.available = Math.min(itemObj.totalStock, itemObj.available + qty);
                            this._setStorage('e_alatsukan_inventory', inventory);
                        } 
                        // If moving from a free state back to holding stock
                        else if (freeStates.includes(oldStatus) && heldStates.includes(newStatus)) {
                            itemObj.available = Math.max(0, itemObj.available - qty);
                            this._setStorage('e_alatsukan_inventory', inventory);
                        }
                    }
                    return { success: true };
                }
                return { success: false, error: 'Tempahan tidak dijumpai' };
            }
            case 'deleteBooking': {
                const bookings = this._getStorage('e_alatsukan_bookings');
                const inventory = this._getStorage('e_alatsukan_inventory');
                
                const idx = bookings.findIndex(b => b.id === data.bookingId);
                if (idx !== -1) {
                    const oldStatus = bookings[idx].status;
                    const invId = bookings[idx].itemId;
                    const qty = bookings[idx].kuantiti;
                    
                    const heldStates = ['Pending', 'Approved'];
                    if (heldStates.includes(oldStatus)) {
                        const itemObj = inventory.find(i => i.id === invId);
                        if (itemObj) {
                            itemObj.available = Math.min(itemObj.totalStock, itemObj.available + qty);
                            this._setStorage('e_alatsukan_inventory', inventory);
                        }
                    }
                    
                    const filtered = bookings.filter(b => b.id !== data.bookingId);
                    this._setStorage('e_alatsukan_bookings', filtered);
                    return { success: true };
                }
                return { success: false, error: 'Tempahan tidak dijumpai' };
            }

            // ══ LOGS ═══════════════════════════════════════════════════════
            case 'getActivityLogs': {
                const logs = this._getStorage('e_alatsukan_activity_logs');
                return logs.sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 50);
            }
            case 'logActivity': {
                const logs = this._getStorage('e_alatsukan_activity_logs');
                const newId = logs.length > 0 ? Math.max(...logs.map(l => l.id)) + 1 : 1;
                const newLog = {
                    id: newId,
                    action: data.action,
                    desc: data.desc,
                    type: data.type || 'info',
                    user: data.user || 'Sistem',
                    time: new Date().toISOString()
                };
                logs.push(newLog);
                this._setStorage('e_alatsukan_activity_logs', logs);
                return { success: true };
            }
            case 'getLoginHistory': {
                const history = this._getStorage('e_alatsukan_login_history');
                return history.sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 50);
            }
            case 'logLogin': {
                const history = this._getStorage('e_alatsukan_login_history');
                const newId = history.length > 0 ? Math.max(...history.map(h => h.id)) + 1 : 1;
                const newRecord = {
                    id: newId,
                    name: data.name,
                    role: data.role || 'Peminjam',
                    ip: '127.0.0.1',
                    device: 'Chrome',
                    status: data.status,
                    time: new Date().toISOString()
                };
                history.push(newRecord);
                this._setStorage('e_alatsukan_login_history', history);
                return { success: true };
            }
            default:
                return { error: 'Action not found' };
        }
    },

    // ══ INVENTORY METHOD WRAPPERS ══════════════════════════════════
    getInventory: async function() { 
        return (await this._fetchAPI('getInventory')) || [];
    },

    addInventory: async function(item) {
        const result = await this._fetchAPI('addInventory', item);
        if (result && !result.error) {
            const p = typeof getProfile === 'function' ? getProfile() : null;
            await this.logActivity('Tambah Inventori', `${p ? p.name : 'Admin'} menambah alatan: ${item.name}`, 'success', p ? p.name : 'Admin');
        }
        return result || { success: false };
    },

    updateInventory: async function(id, data) {
        data.id = id;
        const result = await this._fetchAPI('updateInventory', data);
        if (result && !result.error) {
            const p = typeof getProfile === 'function' ? getProfile() : null;
            await this.logActivity('Kemaskini Inventori', `${p ? p.name : 'Admin'} mengemaskini alatan ID: ${id}`, 'info', p ? p.name : 'Admin');
        }
        return result || { success: false };
    },

    deleteInventory: async function(id) {
        const result = await this._fetchAPI('deleteInventory', { id });
        if (result && !result.error) {
            const p = typeof getProfile === 'function' ? getProfile() : null;
            await this.logActivity('Padam Inventori', `${p ? p.name : 'Admin'} memadam alatan: ${id}`, 'danger', p ? p.name : 'Admin');
        }
        return result || { success: false };
    },

    // ══ BOOKINGS METHOD WRAPPERS ═══════════════════════════════════
    getBookings: async function() { 
        return (await this._fetchAPI('getBookings')) || []; 
    },

    addBooking: async function(bookingData) {
        const result = await this._fetchAPI('addBooking', bookingData);
        if (result && !result.error) {
            const p = typeof getProfile === 'function' ? getProfile() : null;
            if (p) await this.logActivity('Tempahan Baru', `${p.name} membuat tempahan baru`, 'info', p.name);
        }
        return result || { success: false };
    },

    updateBookingStatus: async function(bookingId, newStatus, adminName = 'Admin') {
        const result = await this._fetchAPI('updateBookingStatus', { bookingId, newStatus, adminName });
        if (result && !result.error) {
            let t = 'info';
            if (newStatus === 'Approved') t = 'success';
            if (newStatus === 'Rejected') t = 'danger';
            if (newStatus === 'Returned') t = 'primary';
            await this.logActivity('Status Tempahan', `${adminName} menukar ${bookingId} → ${newStatus}`, t, adminName);
        }
        return result || { success: false };
    },

    deleteBooking: async function(bookingId) {
        const result = await this._fetchAPI('deleteBooking', { bookingId });
        if (result && !result.error) {
            const p = typeof getProfile === 'function' ? getProfile() : null;
            const a = p ? p.name : 'Pengguna';
            await this.logActivity('Padam Tempahan', `${a} memadam tempahan ${bookingId}`, 'danger', a);
        }
        return result || { success: false };
    },

    // ══ USERS METHOD WRAPPERS ══════════════════════════════════════
    getUsers: async function() { 
        return (await this._fetchAPI('getUsers')) || []; 
    },

    addUser: async function(userData) {
        const result = await this._fetchAPI('addUser', userData);
        if (result && !result.error) {
            const p = typeof getProfile === 'function' ? getProfile() : null;
            await this.logActivity('Tambah Pengguna', `${p ? p.name : 'Admin'} menambah pengguna: ${userData.name}`, 'success', p ? p.name : 'Admin');
        }
        return result || { success: false };
    },

    updateUser: async function(userId, userData) {
        userData.id = userId;
        const result = await this._fetchAPI('updateUser', userData);
        if (result && !result.error) {
            const p = typeof getProfile === 'function' ? getProfile() : null;
            await this.logActivity('Kemaskini Pengguna', `${p ? p.name : 'Admin'} mengemaskini pengguna ID: ${userId}`, 'info', p ? p.name : 'Admin');
        }
        return result || { success: false };
    },

    deleteUser: async function(userId) {
        const result = await this._fetchAPI('deleteUser', { id: userId });
        if (result && !result.error) {
            const p = typeof getProfile === 'function' ? getProfile() : null;
            await this.logActivity('Padam Pengguna', `${p ? p.name : 'Admin'} memadam pengguna: ${userId}`, 'danger', p ? p.name : 'Admin');
        }
        return result || { success: false };
    },

    // ══ STATS METHOD WRAPPERS ══════════════════════════════════════
    getStats: async function() {
        const inv = await this.getInventory();
        const bk  = await this.getBookings();
        return {
            totalItems:       inv.length,
            activeBookings:   bk.filter(b => b.status === 'Approved').length,
            pendingApprovals: bk.filter(b => b.status === 'Pending').length,
            overdueReturns:   bk.filter(b => {
                if (b.status !== 'Approved') return false;
                const today = new Date();
                today.setHours(0,0,0,0);
                return new Date(b.tarikh_pulang) < today;
            }).length,
            returned:         bk.filter(b => b.status === 'Returned').length,
            totalBookings:    bk.length
        };
    },

    // ══ ACTIVITY LOG METHOD WRAPPERS ═══════════════════════════════
    getActivityLogs: async function() { 
        return (await this._fetchAPI('getActivityLogs')) || []; 
    },

    logActivity: async function(action, desc, type = 'info', user = 'Sistem') {
        return await this._fetchAPI('logActivity', { action, desc, type, user }) || { success: false };
    },

    // ══ LOGIN HISTORY METHOD WRAPPERS ══════════════════════════════
    getLoginHistory: async function() { 
        return (await this._fetchAPI('getLoginHistory')) || []; 
    },

    logLogin: async function(name, role, status) {
        return await this._fetchAPI('logLogin', { name, role, status }) || { success: false };
    },

    // ══ ONLINE / OFFLINE TRACKING ══════════════════════════════════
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

// Auto initialize simulated database on script load
DataService._initDB();

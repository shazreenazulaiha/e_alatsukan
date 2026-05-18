/**
 * Notification Utility for E-AlatSukan
 * Uses SweetAlert2 for premium toast notifications
 * And handles persistent notification list in localStorage
 */

const NOTIF_KEY = 'e_alatsukan_notifications';

const Toast = Swal.mixin({
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer)
        toast.addEventListener('mouseleave', Swal.resumeTimer)
    }
});

/**
 * Show a toast notification
 * @param {string} title - The message to display
 * @param {string} icon - 'success', 'error', 'warning', 'info'
 */
function showToast(title, icon = 'success') {
    Toast.fire({
        icon: icon,
        title: title
    });
}

/**
 * Save a notification to persistent storage
 * @param {string} title 
 * @param {string} message 
 * @param {string} type - 'success', 'warning', 'danger', 'info'
 */
function addNotification(title, message, type = 'info') {
    const notifications = JSON.parse(localStorage.getItem(NOTIF_KEY)) || [];
    const newNotif = {
        id: Date.now(),
        title: title,
        message: message,
        type: type,
        time: new Date().toISOString(),
        read: false
    };
    notifications.unshift(newNotif); // Add to beginning
    // Keep only last 20 notifications
    if (notifications.length > 20) notifications.pop();
    localStorage.setItem(NOTIF_KEY, JSON.stringify(notifications));
    
    // Update the UI if the function exists
    if (typeof renderNotifications === 'function') {
        renderNotifications();
    }
    
    // Show toast as well
    showToast(message, type === 'danger' ? 'error' : type);
}

function getNotifications() {
    return JSON.parse(localStorage.getItem(NOTIF_KEY)) || [];
}

function clearNotifications() {
    localStorage.setItem(NOTIF_KEY, JSON.stringify([]));
    if (typeof renderNotifications === 'function') {
        renderNotifications();
    }
}

function markAllAsRead() {
    const notifications = getNotifications();
    notifications.forEach(n => n.read = true);
    localStorage.setItem(NOTIF_KEY, JSON.stringify(notifications));
    renderNotifications();
}

/**
 * Render the notification list in the dropdown
 */
function renderNotifications() {
    const list = document.getElementById('notifList');
    const countBadge = document.getElementById('notifCount');
    if (!list || !countBadge) return;

    const notifications = getNotifications();
    
    const unreadCount = notifications.filter(n => !n.read).length;
    if (unreadCount > 0) {
        countBadge.innerText = unreadCount;
        countBadge.classList.remove('d-none');
    } else {
        countBadge.classList.add('d-none');
    }

    if (notifications.length === 0) {
        list.innerHTML = '<div class="p-4 text-center text-muted small">Tiada notifikasi baru.</div>';
        return;
    }

    list.innerHTML = '';
    notifications.forEach(n => {
        const item = document.createElement('div');
        item.className = `notif-item ${!n.read ? 'unread' : ''}`;
        
        let iconClass = 'fa-info-circle';
        let iconBg = 'bg-info';
        if (n.type === 'success') { iconClass = 'fa-check-circle'; iconBg = 'bg-success'; }
        if (n.type === 'warning') { iconClass = 'fa-exclamation-triangle'; iconBg = 'bg-warning'; }
        if (n.type === 'danger') { iconClass = 'fa-times-circle'; iconBg = 'bg-danger'; }

        const timeAgo = formatTime(n.time);

                item.innerHTML = `
            <div class="notif-icon ${iconBg} text-white">
                <i class="fas ${iconClass}"></i>
            </div>
            <div class="notif-content">
                <h6>${n.title}</h6>
                <p>${n.message}</p>
                <span>${timeAgo}</span>
            </div>
        `;
        
        item.onclick = (e) => {
            e.stopPropagation();
            const allNotifs = getNotifications();
            const index = allNotifs.findIndex(notif => notif.id === n.id);
            if (index !== -1) {
                allNotifs[index].read = true;
                localStorage.setItem(NOTIF_KEY, JSON.stringify(allNotifs));
                renderNotifications();
            }
        };
        
        list.appendChild(item);
    });
}

function formatTime(isoStr) {
    const date = new Date(isoStr);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return 'Baru tadi';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minit lepas`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} jam lepas`;
    return date.toLocaleDateString('ms-MY');
}

// Auto render on load if elements exist
document.addEventListener('DOMContentLoaded', () => {
    renderNotifications();
});

// Global alert override (optional but safer to call showToast explicitly)
window.nativeAlert = window.alert;
// window.alert = (msg) => showToast(msg, 'info'); // Uncomment if you want to override all alerts

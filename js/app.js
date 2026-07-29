// ===== Main Application Controller =====

// Current order state
let currentOrder = [];

// App initialization
document.addEventListener('DOMContentLoaded', async () => {
    // Initialize database
    await db.init();

    // Setup navigation
    setupNavigation();

    // Setup date display
    updateDateDisplay();

    // Load initial page
    loadKasirPage();

    // Setup sidebar toggle for mobile
    document.getElementById('menuToggle').addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('open');
    });

    // Close sidebar when clicking outside on mobile
    document.querySelector('.main-content').addEventListener('click', () => {
        document.getElementById('sidebar').classList.remove('open');
    });
});

function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            // Update active nav
            navItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');

            // Switch page
            const page = item.dataset.page;
            switchPage(page);

            // Close mobile sidebar
            document.getElementById('sidebar').classList.remove('open');
        });
    });
}

function switchPage(pageName) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

    // Show target page
    const targetPage = document.getElementById(`page-${pageName}`);
    if (targetPage) {
        targetPage.classList.add('active');
    }

    // Update title
    const titles = {
        kasir: 'Kasir',
        menu: 'Kelola Menu',
        laporan: 'Laporan',
        riwayat: 'Riwayat Transaksi',
        backup: 'Backup & Restore',
        settings: 'Pengaturan'
    };
    document.getElementById('pageTitle').textContent = titles[pageName] || pageName;

    // Load page data
    switch (pageName) {
        case 'kasir':
            loadKasirPage();
            break;
        case 'menu':
            loadMenuPage();
            break;
        case 'laporan':
            loadLaporanPage('harian');
            break;
        case 'riwayat':
            loadRiwayatPage();
            break;
        case 'backup':
            loadBackupPage();
            break;
        case 'settings':
            loadSettingsPage();
            break;
    }
}

function updateDateDisplay() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('dateDisplay').textContent = now.toLocaleDateString('id-ID', options);
}

// ===== UTILITY FUNCTIONS =====
function formatCurrency(amount) {
    return 'Rp ' + amount.toLocaleString('id-ID');
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatTime(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

function getToday() {
    return new Date().toISOString().split('T')[0];
}

function getStartOfWeek() {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const start = new Date(now.setDate(diff));
    start.setHours(0, 0, 0, 0);
    return start;
}

function getStartOfMonth() {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
}


// ===== BACKUP PAGE =====
async function loadBackupPage() {
    const menu = await db.getAllMenu();
    const transactions = await db.getAllTransactions();

    const statsEl = document.getElementById('backupStats');
    statsEl.innerHTML = `
        <h4>📊 Data Saat Ini</h4>
        <div class="stats-grid">
            <div class="stat-item">
                <span class="stat-number">${menu.length}</span>
                <span class="stat-label">Menu Item</span>
            </div>
            <div class="stat-item">
                <span class="stat-number">${transactions.length}</span>
                <span class="stat-label">Transaksi</span>
            </div>
        </div>
    `;
}

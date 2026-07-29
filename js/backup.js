// ===== Backup & Restore (Export/Import JSON) =====

async function exportData() {
    try {
        const menu = await db.getAllMenu();
        const transactions = await db.getAllTransactions();
        const settings = getSettings();

        const data = {
            version: '2.0',
            exportDate: new Date().toISOString(),
            menu: menu,
            transactions: transactions,
            settings: settings
        };

        const json = JSON.stringify(data, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        // Generate filename with date
        const now = new Date();
        const dateStr = `${now.getFullYear()}${(now.getMonth()+1).toString().padLeft(2,'0')}${now.getDate().toString().padLeft(2,'0')}`;
        const timeStr = `${now.getHours().toString().padLeft(2,'0')}${now.getMinutes().toString().padLeft(2,'0')}`;
        const filename = `kasir-backup-${dateStr}-${timeStr}.json`;

        // Trigger download
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        showToast(`✅ Data berhasil di-export! (${menu.length} menu, ${transactions.length} transaksi)`);
    } catch (error) {
        showToast('❌ Gagal export data: ' + error.message);
    }
}

async function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';

    input.onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        try {
            const text = await file.text();
            const data = JSON.parse(text);

            // Validate format
            if (!data.menu || !data.transactions) {
                throw new Error('Format file tidak valid. Pastikan file dari export Kasir POS.');
            }

            // Confirm before importing
            const menuCount = data.menu.length;
            const txCount = data.transactions.length;
            const exportDate = new Date(data.exportDate).toLocaleString('id-ID');

            const confirmed = confirm(
                `Import data dari backup?\n\n` +
                `📅 Tanggal backup: ${exportDate}\n` +
                `📋 Menu: ${menuCount} item\n` +
                `📜 Transaksi: ${txCount} records\n\n` +
                `⚠️ Data yang ada sekarang akan DITIMPA!\n` +
                `Lanjutkan?`
            );

            if (!confirmed) return;

            // Clear existing data and import
            await clearAllData();
            await importMenuData(data.menu);
            await importTransactionData(data.transactions);

            // Restore settings if present
            if (data.settings) {
                saveSettings(data.settings);
            }

            showToast(`✅ Import berhasil! ${menuCount} menu, ${txCount} transaksi`);

            // Refresh current page
            const activePage = document.querySelector('.nav-item.active');
            if (activePage) {
                switchPage(activePage.dataset.page);
            }
        } catch (error) {
            showToast('❌ Gagal import: ' + error.message);
        }
    };

    input.click();
}

async function clearAllData() {
    return new Promise((resolve, reject) => {
        const tx = db.db.transaction(['menu', 'transactions'], 'readwrite');
        const menuStore = tx.objectStore('menu');
        const txStore = tx.objectStore('transactions');

        menuStore.clear();
        txStore.clear();

        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
}

async function importMenuData(items) {
    for (const item of items) {
        // Remove id so it gets auto-generated
        const { id, ...itemData } = item;
        await db.addMenu(itemData);
    }
}

async function importTransactionData(transactions) {
    for (const tx of transactions) {
        // Remove id so it gets auto-generated
        const { id, ...txData } = tx;
        await db.addTransaction(txData);
    }
}

// ===== Toast notification =====
function showToast(message) {
    // Remove existing toast
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);

    // Auto remove after 3s
    setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Polyfill padLeft for string
String.prototype.padLeft = function(length, char) {
    return (char.repeat(length) + this).slice(-length);
};

// ===== Riwayat Page Logic =====

async function loadRiwayatPage() {
    const filterDate = document.getElementById('filterDate');
    filterDate.value = getToday();
    filterDate.addEventListener('change', () => renderRiwayat(filterDate.value));
    await renderRiwayat(getToday());
}

async function renderRiwayat(dateStr) {
    const list = document.getElementById('riwayatList');
    const transactions = await db.getTransactionsByDate(dateStr);

    if (transactions.length === 0) {
        list.innerHTML = '<p style="text-align:center;color:var(--text-light);padding:40px;">Tidak ada transaksi pada tanggal ini</p>';
        return;
    }

    // Sort by newest first
    transactions.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    list.innerHTML = transactions.map(tx => `
        <div class="riwayat-card">
            <div class="riwayat-header">
                <span class="riwayat-time">🕐 ${formatTime(tx.timestamp)}</span>
                <span class="riwayat-total">${formatCurrency(tx.total)}</span>
            </div>
            <div class="riwayat-items">
                ${tx.items.map(item => `
                    <div class="riwayat-item">
                        <span>${item.name} x${item.qty}</span>
                        <span>${formatCurrency(item.subtotal)}</span>
                    </div>
                `).join('')}
            </div>
        </div>
    `).join('');
}

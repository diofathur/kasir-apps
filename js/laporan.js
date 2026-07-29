// ===== Laporan Page Logic =====

async function loadLaporanPage(period) {
    setupLaporanTabs();
    await renderLaporan(period || 'harian');
}

function setupLaporanTabs() {
    const tabs = document.querySelectorAll('.lap-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            renderLaporan(tab.dataset.period);
        });
    });
}

async function renderLaporan(period) {
    let transactions = [];
    const now = new Date();

    switch (period) {
        case 'harian':
            transactions = await db.getTransactionsByDate(getToday());
            break;
        case 'mingguan':
            const startWeek = getStartOfWeek();
            transactions = await db.getTransactionsByDateRange(startWeek, now);
            break;
        case 'bulanan':
            const startMonth = getStartOfMonth();
            transactions = await db.getTransactionsByDateRange(startMonth, now);
            break;
    }

    // Calculate summary
    const totalIncome = transactions.reduce((sum, tx) => sum + tx.total, 0);
    const totalCount = transactions.length;
    const avgTransaction = totalCount > 0 ? Math.round(totalIncome / totalCount) : 0;

    document.getElementById('totalIncome').textContent = formatCurrency(totalIncome);
    document.getElementById('totalTransactions').textContent = totalCount;
    document.getElementById('avgTransaction').textContent = formatCurrency(avgTransaction);

    // Calculate top items
    const itemCounts = {};
    transactions.forEach(tx => {
        tx.items.forEach(item => {
            if (!itemCounts[item.name]) {
                itemCounts[item.name] = { name: item.name, count: 0, revenue: 0 };
            }
            itemCounts[item.name].count += item.qty;
            itemCounts[item.name].revenue += item.subtotal;
        });
    });

    const topItems = Object.values(itemCounts)
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

    const topItemsEl = document.getElementById('topItems');
    if (topItems.length === 0) {
        topItemsEl.innerHTML = '<p style="color:var(--text-light);padding:20px;text-align:center;">Belum ada data transaksi</p>';
    } else {
        topItemsEl.innerHTML = topItems.map((item, idx) => `
            <div class="top-item">
                <span class="top-item-name">${idx + 1}. ${item.name}</span>
                <span class="top-item-count">${item.count}x terjual — ${formatCurrency(item.revenue)}</span>
            </div>
        `).join('');
    }
}

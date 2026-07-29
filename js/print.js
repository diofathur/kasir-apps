// ===== Receipt Printing =====

function printReceipt(transaction) {
    const receiptEl = document.getElementById('receiptPrint');
    const settings = getSettings();

    const itemsHtml = transaction.items.map(item => `
        <div class="receipt-item">
            <span>${item.name} x${item.qty}</span>
            <span>${formatCurrency(item.subtotal)}</span>
        </div>
    `).join('');

    const time = new Date(transaction.timestamp);
    const dateStr = time.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const timeStr = time.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    let headerHtml = `<strong>${settings.storeName}</strong>`;
    if (settings.storeTagline) headerHtml += `<br><span>${settings.storeTagline}</span>`;
    if (settings.storeAddress) headerHtml += `<br><small>${settings.storeAddress}</small>`;
    if (settings.storePhone) headerHtml += `<br><small>${settings.storePhone}</small>`;

    const footerText = settings.receiptFooter.replace(/\n/g, '<br>');

    receiptEl.innerHTML = `
        <div class="receipt-header">
            ${headerHtml}<br>
            <span>================================</span><br>
            <span>${dateStr} ${timeStr}</span>
        </div>
        <div class="receipt-items">
            <span>--------------------------------</span>
            ${itemsHtml}
            <span>--------------------------------</span>
        </div>
        <div class="receipt-total">
            <span>TOTAL</span>
            <span>${formatCurrency(transaction.total)}</span>
        </div>
        <div class="receipt-item">
            <span>Bayar</span>
            <span>${formatCurrency(transaction.paid)}</span>
        </div>
        <div class="receipt-item">
            <span>Kembali</span>
            <span>${formatCurrency(transaction.change)}</span>
        </div>
        <div class="receipt-footer">
            <br>
            <span>${footerText}</span>
        </div>
    `;

    // Trigger print
    setTimeout(() => {
        window.print();
    }, 200);
}

// ===== Settings Page - Store Info & Receipt Configuration =====

const DEFAULT_SETTINGS = {
    storeName: 'KASIR POS',
    storeTagline: 'Makanan & Minuman',
    storeAddress: '',
    storePhone: '',
    receiptFooter: 'Terima kasih!\nSelamat menikmati'
};

function getSettings() {
    const stored = localStorage.getItem('kasir_settings');
    if (stored) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
    }
    return { ...DEFAULT_SETTINGS };
}

function saveSettings(settings) {
    localStorage.setItem('kasir_settings', JSON.stringify(settings));
}

function loadSettingsPage() {
    const settings = getSettings();

    document.getElementById('storeName').value = settings.storeName;
    document.getElementById('storeTagline').value = settings.storeTagline;
    document.getElementById('storeAddress').value = settings.storeAddress;
    document.getElementById('storePhone').value = settings.storePhone;
    document.getElementById('receiptFooter').value = settings.receiptFooter;

    updateReceiptPreview();
    setupSettingsEvents();
}

function setupSettingsEvents() {
    const form = document.getElementById('settingsForm');
    // Remove old listener by cloning
    const newForm = form.cloneNode(true);
    form.parentNode.replaceChild(newForm, form);

    newForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const settings = {
            storeName: document.getElementById('storeName').value.trim() || DEFAULT_SETTINGS.storeName,
            storeTagline: document.getElementById('storeTagline').value.trim(),
            storeAddress: document.getElementById('storeAddress').value.trim(),
            storePhone: document.getElementById('storePhone').value.trim(),
            receiptFooter: document.getElementById('receiptFooter').value.trim() || DEFAULT_SETTINGS.receiptFooter
        };
        saveSettings(settings);
        updateReceiptPreview();
        showToast('✅ Pengaturan berhasil disimpan!');
    });

    // Live preview on input
    ['storeName', 'storeTagline', 'storeAddress', 'storePhone', 'receiptFooter'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('input', updateReceiptPreview);
        }
    });
}

function updateReceiptPreview() {
    const preview = document.getElementById('receiptPreview');
    if (!preview) return;

    const storeName = document.getElementById('storeName').value.trim() || DEFAULT_SETTINGS.storeName;
    const tagline = document.getElementById('storeTagline').value.trim();
    const address = document.getElementById('storeAddress').value.trim();
    const phone = document.getElementById('storePhone').value.trim();
    const footer = document.getElementById('receiptFooter').value.trim() || DEFAULT_SETTINGS.receiptFooter;

    preview.innerHTML = `
        <div class="preview-receipt">
            <div class="preview-header">
                <strong>${storeName}</strong>
                ${tagline ? `<br><span>${tagline}</span>` : ''}
                ${address ? `<br><small>${address}</small>` : ''}
                ${phone ? `<br><small>${phone}</small>` : ''}
            </div>
            <div class="preview-separator">================================</div>
            <div class="preview-body">
                <div class="preview-line"><span>Nasi Goreng x2</span><span>Rp 30.000</span></div>
                <div class="preview-line"><span>Es Teh x1</span><span>Rp 5.000</span></div>
                <div class="preview-separator">--------------------------------</div>
                <div class="preview-line bold"><span>TOTAL</span><span>Rp 35.000</span></div>
                <div class="preview-line"><span>Bayar</span><span>Rp 50.000</span></div>
                <div class="preview-line"><span>Kembali</span><span>Rp 15.000</span></div>
            </div>
            <div class="preview-footer">${footer.replace(/\n/g, '<br>')}</div>
        </div>
    `;
}

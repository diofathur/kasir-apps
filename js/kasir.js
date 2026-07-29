// ===== Kasir Page Logic =====

async function loadKasirPage() {
    await renderMenuGrid('all');
    setupCategoryTabs();
    setupOrderActions();
    renderOrder();
}

function setupCategoryTabs() {
    const tabs = document.querySelectorAll('.cat-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            renderMenuGrid(tab.dataset.cat);
        });
    });
}

async function renderMenuGrid(category) {
    const grid = document.getElementById('menuGrid');
    let items;

    if (category === 'all') {
        items = await db.getAllMenu();
    } else {
        items = await db.getMenuByCategory(category);
    }

    if (items.length === 0) {
        grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--text-light);padding:40px;">Belum ada menu. Tambah menu di halaman "Menu".</p>';
        return;
    }

    grid.innerHTML = items.map(item => `
        <div class="menu-card" data-id="${item.id}" onclick="addToOrder(${item.id})">
            ${item.image 
                ? `<img src="${item.image}" class="menu-card-img" alt="${item.name}">`
                : `<span class="menu-card-icon">${item.category === 'makanan' ? '🍽️' : '🥤'}</span>`
            }
            <span class="menu-card-name">${item.name}</span>
            <span class="menu-card-price">${formatCurrency(item.price)}</span>
        </div>
    `).join('');
}

async function addToOrder(menuId) {
    const items = await db.getAllMenu();
    const menuItem = items.find(i => i.id === menuId);
    if (!menuItem) return;

    const existing = currentOrder.find(o => o.id === menuId);
    if (existing) {
        existing.qty += 1;
    } else {
        currentOrder.push({
            id: menuItem.id,
            name: menuItem.name,
            price: menuItem.price,
            category: menuItem.category,
            qty: 1
        });
    }

    renderOrder();
}

function renderOrder() {
    const container = document.getElementById('orderItems');
    const totalEl = document.getElementById('orderTotal');
    const payBtn = document.getElementById('btnPay');

    if (currentOrder.length === 0) {
        container.innerHTML = '<p class="empty-order">Belum ada pesanan</p>';
        totalEl.textContent = formatCurrency(0);
        payBtn.disabled = true;
        return;
    }

    container.innerHTML = currentOrder.map(item => `
        <div class="order-item">
            <div class="order-item-info">
                <div class="order-item-name">${item.name}</div>
                <div class="order-item-price">${formatCurrency(item.price)}</div>
            </div>
            <div class="order-item-qty">
                <button class="qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
                <span>${item.qty}</span>
                <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
            </div>
            <div class="order-item-subtotal">${formatCurrency(item.price * item.qty)}</div>
        </div>
    `).join('');

    const total = currentOrder.reduce((sum, item) => sum + (item.price * item.qty), 0);
    totalEl.textContent = formatCurrency(total);
    payBtn.disabled = false;
}

function changeQty(id, delta) {
    const item = currentOrder.find(o => o.id === id);
    if (!item) return;

    item.qty += delta;
    if (item.qty <= 0) {
        currentOrder = currentOrder.filter(o => o.id !== id);
    }

    renderOrder();
}

function setupOrderActions() {
    // Clear order
    document.getElementById('btnClearOrder').addEventListener('click', () => {
        currentOrder = [];
        renderOrder();
    });

    // Pay button
    document.getElementById('btnPay').addEventListener('click', openPaymentModal);

    // Payment modal
    document.getElementById('paymentClose').addEventListener('click', closePaymentModal);
    document.getElementById('btnCancelPayment').addEventListener('click', closePaymentModal);
    document.getElementById('paymentAmount').addEventListener('input', calculateChange);
    document.getElementById('btnConfirmPayment').addEventListener('click', confirmPayment);
}

function openPaymentModal() {
    const total = currentOrder.reduce((sum, item) => sum + (item.price * item.qty), 0);
    document.getElementById('paymentTotal').textContent = formatCurrency(total);
    document.getElementById('paymentAmount').value = '';
    document.getElementById('paymentChange').textContent = formatCurrency(0);
    document.getElementById('btnConfirmPayment').disabled = true;
    document.getElementById('paymentModal').classList.add('active');
    document.getElementById('paymentAmount').focus();
}

function closePaymentModal() {
    document.getElementById('paymentModal').classList.remove('active');
}

function calculateChange() {
    const total = currentOrder.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const paid = parseInt(document.getElementById('paymentAmount').value) || 0;
    const change = paid - total;

    document.getElementById('paymentChange').textContent = formatCurrency(Math.max(0, change));
    document.getElementById('btnConfirmPayment').disabled = paid < total;

    // Change color based on sufficient payment
    const changeEl = document.getElementById('paymentChange');
    changeEl.style.color = paid >= total ? 'var(--success)' : 'var(--danger)';
}

async function confirmPayment() {
    const total = currentOrder.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const paid = parseInt(document.getElementById('paymentAmount').value) || 0;
    const change = paid - total;

    // Create transaction record
    const transaction = {
        items: currentOrder.map(item => ({
            name: item.name,
            price: item.price,
            qty: item.qty,
            subtotal: item.price * item.qty
        })),
        total: total,
        paid: paid,
        change: change,
        date: getToday(),
        timestamp: new Date().toISOString()
    };

    // Save to database
    await db.addTransaction(transaction);

    // Print receipt
    printReceipt(transaction);

    // Reset order
    currentOrder = [];
    renderOrder();
    closePaymentModal();
}

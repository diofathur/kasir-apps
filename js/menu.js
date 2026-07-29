// ===== Menu Management Page Logic =====

async function loadMenuPage() {
    await renderMenuList();
    setupMenuActions();
}

async function renderMenuList() {
    const list = document.getElementById('menuList');
    const items = await db.getAllMenu();

    if (items.length === 0) {
        list.innerHTML = '<p style="text-align:center;color:var(--text-light);padding:40px;">Belum ada menu. Klik "+ Tambah Menu" untuk mulai.</p>';
        return;
    }

    list.innerHTML = items.map(item => `
        <div class="menu-list-item">
            <span style="font-size:1.5rem">${item.category === 'makanan' ? '🍽️' : '🥤'}</span>
            <span class="item-name">${item.name}</span>
            <span class="item-cat">${item.category}</span>
            <span class="item-price">${formatCurrency(item.price)}</span>
            <div class="item-actions">
                <button class="btn-edit" onclick="editMenu(${item.id})">Edit</button>
                <button class="btn-delete" onclick="deleteMenu(${item.id})">Hapus</button>
            </div>
        </div>
    `).join('');
}

function setupMenuActions() {
    document.getElementById('btnAddMenu').addEventListener('click', () => openMenuModal());
    document.getElementById('modalClose').addEventListener('click', closeMenuModal);
    document.getElementById('btnCancelMenu').addEventListener('click', closeMenuModal);
    document.getElementById('menuForm').addEventListener('submit', saveMenu);
}

function openMenuModal(item = null) {
    const modal = document.getElementById('menuModal');
    const title = document.getElementById('modalTitle');

    if (item) {
        title.textContent = 'Edit Menu';
        document.getElementById('menuId').value = item.id;
        document.getElementById('menuName').value = item.name;
        document.getElementById('menuCategory').value = item.category;
        document.getElementById('menuPrice').value = item.price;
    } else {
        title.textContent = 'Tambah Menu';
        document.getElementById('menuId').value = '';
        document.getElementById('menuForm').reset();
    }

    modal.classList.add('active');
    document.getElementById('menuName').focus();
}

function closeMenuModal() {
    document.getElementById('menuModal').classList.remove('active');
}

async function saveMenu(e) {
    e.preventDefault();

    const id = document.getElementById('menuId').value;
    const item = {
        name: document.getElementById('menuName').value.trim(),
        category: document.getElementById('menuCategory').value,
        price: parseInt(document.getElementById('menuPrice').value)
    };

    if (id) {
        item.id = parseInt(id);
        await db.updateMenu(item);
    } else {
        await db.addMenu(item);
    }

    closeMenuModal();
    await renderMenuList();
}

async function editMenu(id) {
    const items = await db.getAllMenu();
    const item = items.find(i => i.id === id);
    if (item) {
        openMenuModal(item);
    }
}

async function deleteMenu(id) {
    if (confirm('Yakin ingin menghapus menu ini?')) {
        await db.deleteMenu(id);
        await renderMenuList();
    }
}

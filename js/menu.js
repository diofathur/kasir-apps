// ===== Menu Management Page Logic =====

let currentImageData = null; // holds base64 image data
let menuActionsSetup = false; // prevent duplicate event listeners

async function loadMenuPage() {
    await renderMenuList();
    if (!menuActionsSetup) {
        setupMenuActions();
        menuActionsSetup = true;
    }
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
            ${item.image 
                ? `<img src="${item.image}" class="menu-list-thumb" alt="${item.name}">`
                : `<span style="font-size:1.5rem">${item.category === 'makanan' ? '🍽️' : '🥤'}</span>`
            }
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

    // Image upload handlers
    const uploadArea = document.getElementById('imageUploadArea');
    const fileInput = document.getElementById('menuImage');
    const btnRemove = document.getElementById('btnRemoveImage');

    uploadArea.addEventListener('click', (e) => {
        // Don't trigger file input if clicking remove button
        if (e.target.id === 'btnRemoveImage') return;
        fileInput.click();
    });
    fileInput.addEventListener('change', handleImageSelect);
    btnRemove.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        clearImagePreview();
    });
}

function handleImageSelect(e) {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
        showToast('❌ Ukuran foto max 5MB. Silakan pilih file yang lebih kecil.');
        e.target.value = '';
        return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
        // Resize image to max 200x200 for storage efficiency
        resizeImage(event.target.result, 200, 200, (resizedData) => {
            currentImageData = resizedData;
            showImagePreview(resizedData);
        });
    };
    reader.readAsDataURL(file);
}

function resizeImage(dataUrl, maxWidth, maxHeight, callback) {
    const img = new Image();
    img.onload = () => {
        let { width, height } = img;

        if (width > maxWidth || height > maxHeight) {
            const ratio = Math.min(maxWidth / width, maxHeight / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        callback(canvas.toDataURL('image/jpeg', 0.7));
    };
    img.src = dataUrl;
}

function showImagePreview(dataUrl) {
    const preview = document.getElementById('menuImagePreview');
    const placeholder = document.getElementById('imagePlaceholder');
    const btnRemove = document.getElementById('btnRemoveImage');

    preview.src = dataUrl;
    preview.style.display = 'block';
    placeholder.style.display = 'none';
    btnRemove.style.display = 'block';
}

function clearImagePreview() {
    currentImageData = null;
    const preview = document.getElementById('menuImagePreview');
    const placeholder = document.getElementById('imagePlaceholder');
    const btnRemove = document.getElementById('btnRemoveImage');
    const fileInput = document.getElementById('menuImage');

    preview.style.display = 'none';
    preview.src = '';
    placeholder.style.display = 'flex';
    btnRemove.style.display = 'none';
    fileInput.value = '';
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

        // Show existing image if any
        if (item.image) {
            currentImageData = item.image;
            showImagePreview(item.image);
        } else {
            clearImagePreview();
        }
    } else {
        title.textContent = 'Tambah Menu';
        document.getElementById('menuId').value = '';
        document.getElementById('menuName').value = '';
        document.getElementById('menuCategory').value = 'makanan';
        document.getElementById('menuPrice').value = '';
        clearImagePreview();
    }

    modal.classList.add('active');
    document.getElementById('menuName').focus();
}

function closeMenuModal() {
    document.getElementById('menuModal').classList.remove('active');
    currentImageData = null;
}

async function saveMenu(e) {
    e.preventDefault();

    const id = document.getElementById('menuId').value;
    const item = {
        name: document.getElementById('menuName').value.trim(),
        category: document.getElementById('menuCategory').value,
        price: parseInt(document.getElementById('menuPrice').value),
        image: currentImageData || null
    };

    if (id) {
        item.id = parseInt(id);
        await db.updateMenu(item);
    } else {
        await db.addMenu(item);
    }

    closeMenuModal();
    await renderMenuList();
    showToast('✅ Menu berhasil disimpan!');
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

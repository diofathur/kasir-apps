// ===== IndexedDB Database Layer =====
const DB_NAME = 'KasirPOS';
const DB_VERSION = 1;

class Database {
    constructor() {
        this.db = null;
    }

    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                // Menu items store
                if (!db.objectStoreNames.contains('menu')) {
                    const menuStore = db.createObjectStore('menu', { keyPath: 'id', autoIncrement: true });
                    menuStore.createIndex('category', 'category', { unique: false });
                    menuStore.createIndex('name', 'name', { unique: false });
                }

                // Transactions store
                if (!db.objectStoreNames.contains('transactions')) {
                    const txStore = db.createObjectStore('transactions', { keyPath: 'id', autoIncrement: true });
                    txStore.createIndex('date', 'date', { unique: false });
                    txStore.createIndex('timestamp', 'timestamp', { unique: false });
                }
            };
        });
    }

    // ===== MENU OPERATIONS =====
    async getAllMenu() {
        return this._getAll('menu');
    }

    async getMenuByCategory(category) {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction('menu', 'readonly');
            const store = tx.objectStore('menu');
            const index = store.index('category');
            const request = index.getAll(category);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async addMenu(item) {
        return this._add('menu', item);
    }

    async updateMenu(item) {
        return this._put('menu', item);
    }

    async deleteMenu(id) {
        return this._delete('menu', id);
    }

    // ===== TRANSACTION OPERATIONS =====
    async getAllTransactions() {
        return this._getAll('transactions');
    }

    async addTransaction(transaction) {
        return this._add('transactions', transaction);
    }

    async getTransactionsByDateRange(startDate, endDate) {
        const all = await this._getAll('transactions');
        return all.filter(tx => {
            const txDate = new Date(tx.timestamp);
            return txDate >= startDate && txDate <= endDate;
        });
    }

    async getTransactionsByDate(dateStr) {
        const all = await this._getAll('transactions');
        return all.filter(tx => tx.date === dateStr);
    }

    // ===== GENERIC HELPERS =====
    _getAll(storeName) {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction(storeName, 'readonly');
            const store = tx.objectStore(storeName);
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    _add(storeName, data) {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction(storeName, 'readwrite');
            const store = tx.objectStore(storeName);
            const request = store.add(data);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    _put(storeName, data) {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction(storeName, 'readwrite');
            const store = tx.objectStore(storeName);
            const request = store.put(data);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    _delete(storeName, id) {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction(storeName, 'readwrite');
            const store = tx.objectStore(storeName);
            const request = store.delete(id);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }
}

// Global database instance
const db = new Database();

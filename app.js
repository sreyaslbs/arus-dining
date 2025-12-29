// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyCBfFGAtDdrXQfniDfNib9BMSFM_4U-M2Q",
    authDomain: "arushi-dining.firebaseapp.com",
    databaseURL: "https://arushi-dining-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "arushi-dining",
    storageBucket: "arushi-dining.firebasestorage.app",
    messagingSenderId: "590305209404",
    appId: "1:590305209404:web:45496a7c8c8197283aa739"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.database();

// Application State
const state = {
    currentTable: null,
    basket: {},
    orders: {},
    menuItems: {},
    editingFoodItemId: null,
    showingHistory: false
};

// Custom Menu Data for Arus Dining
const sampleMenu = {
    "Breakfast": [
        { name: "Idli", price: 30 },
        { name: "Dosa", price: 30 },
        { name: "Masala Dosa", price: 50 },
        { name: "Chappati", price: 30 },
        { name: "Poori", price: 30 },
        { name: "Porotta", price: 30 },
        { name: "Iddi Appam", price: 30 },
        { name: "Vellayappam", price: 30 }
    ],
    "Lunch": [
        { name: "Veg Meals", price: 70 },
        { name: "Fish Meals", price: 90 },
        { name: "Chicken Meals", price: 100 }
    ],
    "Biriyani": [
        { name: "Veg Biriyani", price: 100 },
        { name: "Egg Biriyani", price: 120 },
        { name: "Chicken Biriyani", price: 150 },
        { name: "Mutton Biriyani", price: 200 },
        { name: "Beef Biriyani", price: 150 },
        { name: "Kalmakazha Biriyani", price: 200 }
    ],
    "Starters": [
        { name: "Paneer Fry", price: 150 },
        { name: "Veg Mini Shots", price: 200 },
        { name: "Gobi Manchurian", price: 150 },
        { name: "Mushroom Fry", price: 150 },
        { name: "Veg Special Fry", price: 150 },
        { name: "Sunny Side Up", price: 20 },
        { name: "Omelette", price: 30 },
        { name: "Egg Bhurjee", price: 30 },
        { name: "Fish Fry", price: 200 },
        { name: "Mini Chicken Shots", price: 200 },
        { name: "Chicken 65", price: 200 },
        { name: "Chicken Lolipop", price: 200 },
        { name: "Chilly Chicken", price: 200 },
        { name: "Beef Dry Fry", price: 200 },
        { name: "Mutton Sukka", price: 300 }
    ],
    "Curries": [
        { name: "Paneer Butter Masala", price: 200 },
        { name: "Mushroom Masala", price: 200 },
        { name: "Mixed Veg Masala", price: 200 },
        { name: "Aloo Matar Masala", price: 200 },
        { name: "Aloo Bhajee", price: 100 },
        { name: "Chicken Masala", price: 200 },
        { name: "Butter Chicken", price: 200 },
        { name: "Beef Curry", price: 200 },
        { name: "Fish Curry", price: 200 },
        { name: "Fish Molly", price: 300 },
        { name: "Mutton Curry", price: 300 }
    ],
    "Tea/Coffee": [
        { name: "Tea", price: 15 },
        { name: "Coffee", price: 20 },
        { name: "Lime Tea", price: 15 },
        { name: "Green Tea", price: 20 },
        { name: "Ginger Tea", price: 20 }
    ],
    "Juices": [
        { name: "Lime Juice", price: 20 },
        { name: "Lime Soda", price: 30 },
        { name: "Mint Lime", price: 30 },
        { name: "Orange Juice", price: 50 },
        { name: "Pineapple Juice", price: 50 },
        { name: "Grape Juice", price: 50 },
        { name: "Mix Fruit Juice", price: 50 }
    ],
    "Dessert": [
        { name: "Ice Cream", price: 50 },
        { name: "Gulab Jamun", price: 50 },
        { name: "Jalebi", price: 50 },
        { name: "Rasgulla", price: 50 },
        { name: "Brownie", price: 100 }
    ]
};

// Initialize App
function initializeApp() {
    loadMenuFromFirebase();
    loadOrdersFromFirebase();
    setupEventListeners();
    generateTableGrid();

    // Register Service Worker
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js')
            .then(reg => console.log('Service Worker registered'))
            .catch(err => console.log('Service Worker registration failed'));
    }
}

// Setup Event Listeners
function setupEventListeners() {
    // Tab Navigation
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Modal Close Buttons
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', () => closeModal(btn.dataset.modal));
    });

    // Close modal on backdrop click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal.id);
            }
        });
    });

    // Take Order Button
    document.getElementById('startOrderBtn').addEventListener('click', () => {
        openModal('tableModal');
    });

    // Change Table Button
    document.getElementById('changeTableBtn').addEventListener('click', () => {
        openModal('tableModal');
    });

    // Basket Button
    document.getElementById('basketBtn').addEventListener('click', showBasketSummary);

    // Confirm Order Button
    document.getElementById('confirmOrderBtn').addEventListener('click', confirmOrder);

    // Add Food Item Button
    document.getElementById('addFoodItemBtn').addEventListener('click', () => {
        state.editingFoodItemId = null;
        document.getElementById('foodItemModalTitle').textContent = 'Add Food Item';
        document.getElementById('foodItemForm').reset();
        openModal('foodItemModal');
    });

    // Save Food Item Button
    document.getElementById('saveFoodItemBtn').addEventListener('click', saveFoodItem);

    // Print Bill Button
    document.getElementById('printBillBtn').addEventListener('click', () => {
        window.print();
    });

    // Toggle History Button
    document.getElementById('toggleHistoryBtn').addEventListener('click', toggleHistoryView);

    // Reset Orders Button
    document.getElementById('resetOrdersBtn').addEventListener('click', resetAllOrders);
}

// Tab Switching
function switchTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    document.getElementById(tabName).classList.add('active');

    if (tabName === 'orders') {
        renderOrders();
    } else if (tabName === 'settings') {
        renderFoodItemsList();
    }
}

// Modal Functions
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// Generate Table Grid
function generateTableGrid() {
    const tableGrid = document.getElementById('tableGrid');
    tableGrid.innerHTML = '';

    for (let i = 1; i <= 10; i++) {
        const tableCard = document.createElement('div');
        tableCard.className = 'table-card';

        // Check if table has active order
        const hasOrder = Object.values(state.orders).some(order =>
            order.table === `Table ${i}` && !order.completed
        );

        if (hasOrder) {
            tableCard.classList.add('occupied');
        }

        tableCard.innerHTML = `
            <div class="table-number">Table ${i}</div>
            <div class="table-status">${hasOrder ? 'Occupied' : 'Available'}</div>
        `;

        tableCard.addEventListener('click', () => selectTable(`Table ${i}`));
        tableGrid.appendChild(tableCard);
    }
}

// Select Table
function selectTable(tableName) {
    state.currentTable = tableName;
    state.basket = {};

    document.getElementById('currentTableBadge').textContent = tableName;
    document.querySelector('.welcome-section').style.display = 'none';
    document.getElementById('menuSection').classList.remove('hidden');

    closeModal('tableModal');
    updateBasketCount();
    renderMenu();
}

// Load Menu from Firebase
function loadMenuFromFirebase() {
    db.ref('menuItems').once('value', (snapshot) => {
        const data = snapshot.val();

        if (data) {
            state.menuItems = data;
        } else {
            // Initialize with sample data
            state.menuItems = {};
            Object.keys(sampleMenu).forEach(category => {
                sampleMenu[category].forEach(item => {
                    const id = `${Date.now()}_${Math.floor(Math.random() * 10000)}`;
                    state.menuItems[id] = {
                        id,
                        name: item.name,
                        category: category,
                        price: item.price
                    };
                });
            });
            db.ref('menuItems').set(state.menuItems);
        }

        renderMenu();
    });
}

// Render Menu
function renderMenu() {
    const menuCategories = document.getElementById('menuCategories');
    menuCategories.innerHTML = '';

    if (Object.keys(state.menuItems).length === 0) {
        menuCategories.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">📋</span>
                <p>No menu items available.</p>
            </div>
        `;
        return;
    }

    const categorizedItems = {};
    Object.values(state.menuItems).forEach(item => {
        if (!categorizedItems[item.category]) {
            categorizedItems[item.category] = [];
        }
        categorizedItems[item.category].push(item);
    });

    // Custom category order
    const categoryOrder = ['Tea/Coffee', 'Breakfast', 'Starters', 'Lunch', 'Biriyani', 'Curries', 'Juices', 'Dessert'];
    const sortedCategories = categoryOrder.filter(cat => categorizedItems[cat]);

    sortedCategories.forEach(category => {
        const categoryDiv = document.createElement('div');
        categoryDiv.className = 'menu-category';

        const categoryHeader = document.createElement('div');
        categoryHeader.className = 'category-header collapsed';
        categoryHeader.innerHTML = `
            <span class="category-name">${getCategoryIcon(category)} ${category}</span>
            <span class="category-toggle">▼</span>
        `;

        const categoryItems = document.createElement('div');
        categoryItems.className = 'category-items';
        categoryItems.style.display = 'none';

        categoryHeader.addEventListener('click', () => {
            document.querySelectorAll('.category-header').forEach(header => {
                if (header !== categoryHeader && !header.classList.contains('collapsed')) {
                    header.classList.add('collapsed');
                    header.nextElementSibling.style.display = 'none';
                }
            });

            categoryHeader.classList.toggle('collapsed');
            categoryItems.style.display = categoryHeader.classList.contains('collapsed') ? 'none' : 'grid';
        });

        categorizedItems[category].forEach(item => {
            const menuItem = document.createElement('div');
            menuItem.className = 'menu-item';

            const quantity = state.basket[item.id]?.quantity || 0;

            menuItem.innerHTML = `
                <div class="item-info">
                    <div class="item-name">${item.name}</div>
                    <div class="item-price">₹${item.price}</div>
                </div>
                <div class="item-controls">
                    <div class="quantity-control">
                        <button class="qty-btn" onclick="updateBasket('${item.id}', -1)">−</button>
                        <span class="qty-display" id="qty-${item.id}">${quantity}</span>
                        <button class="qty-btn" onclick="updateBasket('${item.id}', 1)">+</button>
                    </div>
                </div>
            `;

            categoryItems.appendChild(menuItem);
        });

        categoryDiv.appendChild(categoryHeader);
        categoryDiv.appendChild(categoryItems);
        menuCategories.appendChild(categoryDiv);
    });
}

// Get Category Icon
function getCategoryIcon(category) {
    const icons = {
        'Breakfast': '🌅',
        'Lunch': '🍱',
        'Biriyani': '🍚',
        'Starters': '🥗',
        'Curries': '🍛',
        'Tea/Coffee': '☕',
        'Juices': '🧃',
        'Dessert': '🍰'
    };
    return icons[category] || '🍽️';
}

// Update Basket
function updateBasket(itemId, change) {
    const item = state.menuItems[itemId];
    if (!item) return;

    if (!state.basket[itemId]) {
        state.basket[itemId] = { ...item, quantity: 0 };
    }

    state.basket[itemId].quantity += change;

    if (state.basket[itemId].quantity <= 0) {
        delete state.basket[itemId];
    }

    updateBasketCount();

    // Update display
    const qtyDisplay = document.getElementById(`qty-${itemId}`);
    if (qtyDisplay) {
        qtyDisplay.textContent = state.basket[itemId]?.quantity || 0;
    }
}

// Update Basket Count
function updateBasketCount() {
    const count = Object.values(state.basket).reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('basketCount').textContent = count;
}

// Show Basket Summary
function showBasketSummary() {
    const basketItems = document.getElementById('basketItems');
    basketItems.innerHTML = '';

    if (Object.keys(state.basket).length === 0) {
        basketItems.innerHTML = '<div class="empty-state"><p>Your basket is empty</p></div>';
        document.getElementById('basketTotal').textContent = '₹0';
        openModal('basketModal');
        return;
    }

    let total = 0;

    Object.values(state.basket).forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        const basketItem = document.createElement('div');
        basketItem.className = 'basket-item';
        basketItem.innerHTML = `
            <div class="basket-item-info">
                <div class="basket-item-name">${item.name}</div>
                <div class="basket-item-details">₹${item.price} × ${item.quantity}</div>
            </div>
            <div class="basket-item-price">₹${itemTotal}</div>
        `;
        basketItems.appendChild(basketItem);
    });

    document.getElementById('basketTotal').textContent = `₹${total}`;
    openModal('basketModal');
}

// Confirm Order
function confirmOrder() {
    console.log('confirmOrder called');
    console.log('Basket:', state.basket);

    if (Object.keys(state.basket).length === 0) {
        alert('Please add items to your basket');
        return;
    }

    console.log('Creating order...');
    const orderId = Date.now();
    const order = {
        id: orderId,
        table: state.currentTable,
        items: { ...state.basket },
        timestamp: new Date().toISOString(),
        status: 'Processing',
        completed: false
    };

    console.log('Order created:', order);
    state.orders[orderId] = order;
    db.ref(`orders/${orderId}`).set(order);

    // Reset basket
    state.basket = {};
    updateBasketCount();

    console.log('Closing modal...');
    closeModal('basketModal');

    // Reset to welcome screen
    document.querySelector('.welcome-section').style.display = 'block';
    document.getElementById('menuSection').classList.add('hidden');
    state.currentTable = null;

    // Switch to orders tab to show the order
    state.showingHistory = false; // Ensure we are showing active orders
    updateHistoryToggleButton();
    switchTab('orders');
}

// Load Orders from Firebase
function loadOrdersFromFirebase() {
    db.ref('orders').on('value', (snapshot) => {
        const data = snapshot.val();
        state.orders = data || {};
        renderOrders();
        generateTableGrid(); // Update table status
    });
}

// Toggle History View
function toggleHistoryView() {
    state.showingHistory = !state.showingHistory;
    updateHistoryToggleButton();
    renderOrders();
}

function updateHistoryToggleButton() {
    const btn = document.getElementById('toggleHistoryBtn');
    const label = btn.querySelector('.history-label');
    const title = document.querySelector('.orders-header h2');

    if (state.showingHistory) {
        btn.classList.add('active');
        label.textContent = 'View Active';
        title.textContent = 'Order History';
    } else {
        btn.classList.remove('active');
        label.textContent = 'View History';
        title.textContent = 'Active Orders';
    }
}

// Render Orders
function renderOrders() {
    const ordersList = document.getElementById('ordersList');
    ordersList.innerHTML = '';

    const allOrders = Object.values(state.orders);
    const displayedOrders = state.showingHistory
        ? allOrders.filter(order => order.completed || order.status === 'Paid')
        : allOrders.filter(order => !order.completed && order.status !== 'Paid');

    if (displayedOrders.length === 0) {
        ordersList.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">📭</span>
                <p>No ${state.showingHistory ? 'historical' : 'active'} orders</p>
            </div>
        `;
        return;
    }

    // Sort: Newest first
    displayedOrders.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    displayedOrders.forEach(order => {
        const orderRow = document.createElement('div');
        orderRow.className = 'order-row';

        const orderTime = new Date(order.timestamp).toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit'
        });

        const status = order.status || 'Processing';
        const statusClass = status.toLowerCase();

        let total = 0;
        let itemsSummary = [];

        if (order.items && typeof order.items === 'object') {
            try {
                Object.values(order.items).forEach(item => {
                    if (!item) return;
                    const itemTotal = (item.price || 0) * (item.quantity || 0);
                    total += itemTotal;
                    itemsSummary.push(`${item.quantity}x ${item.name}`);
                });
            } catch (err) {
                console.error('Error calculating total:', err);
            }
        }

        const itemsText = itemsSummary.join(', ');

        // Conditional button states
        const deliveredDisabled = status === 'Delivered' ? 'disabled' : '';
        const billDisabled = status === 'Processing' ? 'disabled' : ''; // Only allow bill if NOT processing? Or maybe always allow? 
        // Original logic: billDisabled = status === 'Processing' ? 'disabled' : ''; 
        // Usually bill is generated after serving (Processing -> Delivered -> Bill -> Paid)

        let actionsHTML = '';

        if (!state.showingHistory) {
            actionsHTML = `
                <div class="cell-actions">
                    <button class="btn btn-secondary btn-icon-only" onclick="editOrder('${order.id}')" title="Edit">✏️</button>
                    <button class="btn btn-success btn-icon-only" onclick="markAsDelivered('${order.id}')" title="Delivered" ${deliveredDisabled}>✓</button>
                    <button class="btn btn-primary btn-icon-only" onclick="generateBill('${order.id}')" title="Bill" ${billDisabled}>🧾</button>
                    <button class="btn btn-danger btn-icon-only" onclick="deleteOrder('${order.id}')" title="Delete">🗑️</button>
                </div>
            `;
        } else {
            actionsHTML = `
                <div class="cell-actions">
                     <span class="order-time">${orderTime}</span>
                </div>
            `;
        }

        orderRow.innerHTML = `
            <div class="order-cell cell-table">${order.table}</div>
            <div class="order-cell cell-items" title="${itemsText}">${itemsText || 'No items'}</div>
            <div class="order-cell cell-total">₹${total}</div>
            <div class="order-cell cell-status">
                <span class="status-badge status-${statusClass}">${status}</span>
            </div>
            ${actionsHTML}
        `;

        ordersList.appendChild(orderRow);
    });
}

// Edit Order
function editOrder(orderId) {
    const order = state.orders[orderId];
    if (!order) return;

    state.currentTable = order.table;
    state.basket = { ...order.items };

    document.getElementById('currentTableBadge').textContent = order.table;
    document.querySelector('.welcome-section').style.display = 'none';
    document.getElementById('menuSection').classList.remove('hidden');

    updateBasketCount();
    renderMenu();

    switchTab('take-order');

    // Delete old order
    db.ref(`orders/${orderId}`).remove();
    delete state.orders[orderId];
}

// Delete Order
function deleteOrder(orderId) {
    if (confirm('Are you sure you want to delete this order? This cannot be undone.')) {
        db.ref(`orders/${orderId}`).remove();
        delete state.orders[orderId];
        renderOrders();
    }
}

// Reset All Orders
function resetAllOrders() {
    if (confirm('DANGER: This will delete ALL orders (active and history). This action cannot be undone. Are you sure?')) {
        db.ref('orders').remove();
        state.orders = {};
        renderOrders();
        alert('All orders have been reset.');
    }
}

// Mark as Delivered
function markAsDelivered(orderId) {
    const order = state.orders[orderId];
    if (!order) return;

    // Update status to Delivered
    order.status = 'Delivered';
    db.ref(`orders/${orderId}/status`).set('Delivered');
    renderOrders();
}

// Generate Bill
function generateBill(orderId) {
    const order = state.orders[orderId];
    if (!order) return;

    const receiptContent = document.getElementById('receiptContent');

    const orderTime = new Date(order.timestamp).toLocaleString('en-IN');

    let total = 0;
    let itemsHTML = '';

    if (order.items && typeof order.items === 'object') {
        try {
            Object.values(order.items).forEach(item => {
                if (!item) return;
                const itemTotal = (item.price || 0) * (item.quantity || 0);
                total += itemTotal;

                itemsHTML += `
                <div class="receipt-item">
                    <span>${item.name || 'Item'} × ${item.quantity || 0}</span>
                    <span>₹${itemTotal}</span>
                </div>
            `;
            });
        } catch (err) {
            console.error('Error generating bill items:', err);
            itemsHTML = '<div class="receipt-item">Error listing items</div>';
        }

        receiptContent.innerHTML = `
        <div class="receipt-header">
            <div class="receipt-title">The Aru Kitchen</div>
            <div>Authentic Indian Dining</div>
            <div>Thank you for dining with us!</div>
        </div>
        <div class="receipt-info">
            <div><span>Table:</span><span>${order.table}</span></div>
            <div><span>Date:</span><span>${orderTime}</span></div>
            <div><span>Order #:</span><span>${order.id}</span></div>
        </div>
        <div class="receipt-items">
            ${itemsHTML}
        </div>
        <div class="receipt-footer">
            <div class="receipt-total">
                <span>TOTAL:</span>
                <span>₹${total}</span>
            </div>
            <div class="receipt-thanks">
                Visit us again! 🙏
            </div>
        </div>
    `;

        // Add paid button handler
        const printBtn = document.getElementById('printBillBtn');
        const modalFooter = printBtn.parentElement;

        // Remove existing paid button if any
        const existingPaidBtn = document.getElementById('markPaidBtn');
        if (existingPaidBtn) existingPaidBtn.remove();

        // Add paid button
        const paidBtn = document.createElement('button');
        paidBtn.id = 'markPaidBtn';
        paidBtn.className = 'btn btn-success';
        paidBtn.innerHTML = '✓ Mark as Paid';
        paidBtn.onclick = () => markAsPaid(orderId);
        modalFooter.insertBefore(paidBtn, printBtn);

        openModal('billModal');
    }
}

// Mark as Paid
function markAsPaid(orderId) {
    const order = state.orders[orderId];
    if (!order) return;

    // Immediately mark as paid and complete without confirmation popup
    order.status = 'Paid';
    order.completed = true;
    db.ref(`orders/${orderId}`).update({
        status: 'Paid',
        completed: true
    });

    closeModal('billModal');
    renderOrders();
    // alert('Order marked as paid and completed!'); // Removed alert
}

// Save Food Item
function saveFoodItem() {
    const name = document.getElementById('foodName').value.trim();
    const category = document.getElementById('foodCategory').value;
    const price = parseInt(document.getElementById('foodPrice').value);

    if (!name || !category || !price) {
        alert('Please fill all fields');
        return;
    }

    const itemId = state.editingFoodItemId || `${Date.now()}_${Math.floor(Math.random() * 10000)}`;

    const foodItem = {
        id: itemId,
        name,
        category,
        price
    };

    state.menuItems[itemId] = foodItem;
    db.ref(`menuItems/${itemId}`).set(foodItem);

    closeModal('foodItemModal');
    renderMenu();
    renderFoodItemsList();
}

// Render Food Items List (Settings)
function renderFoodItemsList() {
    const foodItemsList = document.getElementById('foodItemsList');
    foodItemsList.innerHTML = '';

    if (Object.keys(state.menuItems).length === 0) {
        foodItemsList.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">📋</span>
                <p>No menu items yet.</p>
            </div>
        `;
        return;
    }

    const categorizedItems = {};
    Object.values(state.menuItems).forEach(item => {
        if (!categorizedItems[item.category]) {
            categorizedItems[item.category] = [];
        }
        categorizedItems[item.category].push(item);
    });

    const categoryOrder = ['Tea/Coffee', 'Breakfast', 'Starters', 'Lunch', 'Biriyani', 'Curries', 'Juices', 'Dessert'];
    const sortedCategories = categoryOrder.filter(cat => categorizedItems[cat]);

    sortedCategories.forEach(category => {
        const categorySection = document.createElement('div');
        categorySection.className = 'settings-category-section';

        const categoryHeader = document.createElement('div');
        categoryHeader.className = 'settings-category-header collapsed';
        categoryHeader.style.cursor = 'pointer';
        categoryHeader.innerHTML = `
            <h3>
                <span class="category-toggle-icon">▶</span>
                ${getCategoryIcon(category)} ${category} (${categorizedItems[category].length} items)
            </h3>
        `;

        const categoryItems = document.createElement('div');
        categoryItems.className = 'settings-category-items';
        categoryItems.style.display = 'none';

        categoryHeader.addEventListener('click', () => {
            document.querySelectorAll('.settings-category-header').forEach(header => {
                if (header !== categoryHeader && !header.classList.contains('collapsed')) {
                    header.classList.add('collapsed');
                    header.querySelector('.category-toggle-icon').textContent = '▶';
                    header.nextElementSibling.style.display = 'none';
                }
            });

            const isCollapsed = categoryHeader.classList.toggle('collapsed');
            categoryHeader.querySelector('.category-toggle-icon').textContent = isCollapsed ? '▶' : '▼';
            categoryItems.style.display = isCollapsed ? 'none' : 'grid';
        });

        categorizedItems[category].sort((a, b) => a.name.localeCompare(b.name)).forEach(item => {
            const foodItemCard = document.createElement('div');
            foodItemCard.className = 'food-item-card';

            foodItemCard.innerHTML = `
                <div class="food-item-details">
                    <div class="food-item-name">${item.name}</div>
                    <div class="food-item-meta">
                        <span class="food-item-price">₹${item.price}</span>
                    </div>
                </div>
                <div class="food-item-actions">
                    <button class="btn btn-secondary btn-sm" onclick="editFoodItem('${item.id}')">✏️ Edit</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteFoodItem('${item.id}')">🗑️ Delete</button>
                </div>
            `;

            categoryItems.appendChild(foodItemCard);
        });

        categorySection.appendChild(categoryHeader);
        categorySection.appendChild(categoryItems);
        foodItemsList.appendChild(categorySection);
    });
}

// Edit Food Item
function editFoodItem(itemId) {
    const item = state.menuItems[itemId];
    if (!item) return;

    state.editingFoodItemId = itemId;

    document.getElementById('foodItemModalTitle').textContent = 'Edit Food Item';
    document.getElementById('foodName').value = item.name;
    document.getElementById('foodCategory').value = item.category;
    document.getElementById('foodPrice').value = item.price;

    openModal('foodItemModal');
}

// Delete Food Item
function deleteFoodItem(itemId) {
    if (!confirm('Are you sure you want to delete this item?')) return;

    delete state.menuItems[itemId];
    db.ref(`menuItems/${itemId}`).remove();

    renderMenu();
    renderFoodItemsList();
}

// Populate Database with Sample Menu
function populateDatabase() {
    if (!confirm('This will replace all existing menu items with the Arus Dining menu. Continue?')) {
        return;
    }

    // Clear existing menu items
    state.menuItems = {};

    // Add all items from sampleMenu
    Object.keys(sampleMenu).forEach(category => {
        sampleMenu[category].forEach(item => {
            const id = `${Date.now()}_${Math.floor(Math.random() * 10000)}`;
            state.menuItems[id] = {
                id,
                name: item.name,
                category: category,
                price: item.price
            };
        });
    });

    // Save to Firebase
    db.ref('menuItems').set(state.menuItems)
        .then(() => {
            alert('Database populated successfully with ' + Object.keys(state.menuItems).length + ' items!');
            renderMenu();
            renderFoodItemsList();
        })
        .catch((error) => {
            alert('Error populating database: ' + error.message);
        });
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeApp);


// Render Food Items List (Settings)
function renderFoodItemsList() {
    const foodItemsList = document.getElementById('foodItemsList');
    foodItemsList.innerHTML = '';

    if (Object.keys(state.menuItems).length === 0) {
        foodItemsList.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">📋</span>
                <p>No menu items yet. Click "Populate Database" to load the menu.</p>
            </div>
        `;
        return;
    }

    // Group items by category
    const categorizedItems = {};
    Object.values(state.menuItems).forEach(item => {
        if (!categorizedItems[item.category]) {
            categorizedItems[item.category] = [];
        }
        categorizedItems[item.category].push(item);
    });

    // Sort categories and render each
    Object.keys(categorizedItems).sort().forEach(category => {
        const categorySection = document.createElement('div');
        categorySection.className = 'settings-category-section';

        const categoryHeader = document.createElement('div');
        categoryHeader.className = 'settings-category-header';
        categoryHeader.innerHTML = `
            <h3>${getCategoryIcon(category)} ${category} (${categorizedItems[category].length} items)</h3>
        `;

        const categoryItems = document.createElement('div');
        categoryItems.className = 'settings-category-items';

        // Sort items within category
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

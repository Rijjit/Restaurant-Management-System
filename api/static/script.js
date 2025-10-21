// ✅ Base URL of your Django REST API
const API_BASE = 'http://127.0.0.1:8000/api/';


let cart = [];
let menuItems = [];
let tables = [];

// ✅ Load Tables
async function loadTables() {
    try {
        const response = await fetch(`${API_BASE}tables/`);
        if (!response.ok) throw new Error("Failed to load tables");
        tables = await response.json();

        const select = document.getElementById('table-select');
        select.innerHTML = '<option value="">Select Table</option>';
        tables.forEach(table => {
            const option = document.createElement('option');
            option.value = table.id;
            option.textContent = `Table ${table.number} (Capacity: ${table.capacity})`;
            select.appendChild(option);
        });
    } catch (error) {
        console.error("Error loading tables:", error);
    }
}

// ✅ Load Menu Items
async function loadMenu() {
    try {
        const response = await fetch(`${API_BASE}menu-items/`);
        if (!response.ok) throw new Error("Failed to load menu items");
        menuItems = await response.json();

        console.log("Fetched menu items:", menuItems); // 👀 Debugging log
        displayMenu(menuItems);
        generateCategories();
    } catch (error) {
        console.error("Error loading menu items:", error);
    }
}

// ✅ Display Menu Items
function displayMenu(items) {
    const grid = document.getElementById('menu-grid');
    grid.innerHTML = '';

    if (items.length === 0) {
        grid.innerHTML = `<p class="text-center text-muted">No menu items found.</p>`;
        return;
    }

    items.forEach(item => {
        const col = document.createElement('div');
        col.className = 'col-md-4 mb-4';
        
        // ✅ FIXED: Properly handle image URL
        let imageUrl;
        if (item.image) {
            // If image is already a full URL, use it directly
            if (item.image.startsWith('http')) {
                imageUrl = item.image;
            } else {
                // If it's a relative path, prepend the base URL
                imageUrl = `http://127.0.0.1:8000${item.image}`;
            }
        } else {
            // Fallback to Unsplash
            imageUrl = `https://source.unsplash.com/300x200/?food,${item.category || 'restaurant'}`;
        }

        console.log(`Item: ${item.name}, Image URL: ${imageUrl}`); // 👀 Debugging

        col.innerHTML = `
            <div class="card menu-item h-100">
                <img src="${imageUrl}" class="card-img-top" alt="${item.name}" 
                     onerror="this.src='https://source.unsplash.com/300x200/?food,${item.category || 'restaurant'}'">
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title">${item.name}</h5>
                    <p class="card-text">${item.description || ''}</p>
                    <p class="text-success fw-bold">$${item.price}</p>
                    <button class="btn btn-primary mt-auto add-to-cart" data-id="${item.id}">
                        Add to Cart
                    </button>
                </div>
            </div>
        `;
        grid.appendChild(col);
    });

    // Attach event listeners
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', (e) => addToCart(e.target.dataset.id));
    });
}

// ✅ Generate Category Buttons
function generateCategories() {
    const container = document.getElementById('menu-categories');
    container.innerHTML = '';

    // "All" button
    const allBtn = document.createElement('button');
    allBtn.className = 'btn btn-outline-primary me-2 category-btn active';
    allBtn.textContent = 'All';
    allBtn.dataset.category = 'all';
    allBtn.addEventListener('click', () => filterMenu('all'));
    container.appendChild(allBtn);

    const categories = [...new Set(menuItems.map(item => item.category))];
    categories.forEach(cat => {
        const btn = document.createElement('button');
        btn.className = 'btn btn-outline-primary me-2 category-btn';
        btn.textContent = cat;
        btn.dataset.category = cat;
        btn.addEventListener('click', () => filterMenu(cat));
        container.appendChild(btn);
    });
}

// ✅ Filter Menu by Category
function filterMenu(category) {
    document.querySelectorAll('.category-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    const filtered = category === 'all' ? menuItems : menuItems.filter(item => item.category === category);
    displayMenu(filtered);
}

// ✅ Add to Cart
function addToCart(id) {
    const item = menuItems.find(i => i.id == id);
    const existing = cart.find(c => c.id == id);
    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ ...item, quantity: 1 });
    }
    updateCart();
}

// ✅ Update Cart Display
function updateCart() {
    const list = document.getElementById('cart-list');
    const totalEl = document.getElementById('cart-total');
    list.innerHTML = '';
    let total = 0;

    cart.forEach(item => {
        total += item.price * item.quantity;
        const li = document.createElement('li');
        li.className = 'list-group-item d-flex justify-content-between align-items-center';
        li.innerHTML = `${item.name} x${item.quantity} <span>$${(item.price * item.quantity).toFixed(2)}</span>`;
        list.appendChild(li);
    });

    totalEl.textContent = `Total: $${total.toFixed(2)}`;
    document.getElementById('place-order-btn').disabled = cart.length === 0;
}

// ✅ Place Order
document.getElementById('place-order-btn').addEventListener('click', async () => {
    const tableId = document.getElementById('table-select').value;
    if (!tableId) {
        alert('Please select a table.');
        return;
    }

    try {
        const orderResponse = await fetch(`${API_BASE}orders/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ table: tableId, status: 'pending' }),
        });
        const order = await orderResponse.json();

        // Add Order Items
        for (const item of cart) {
            await fetch(`${API_BASE}order-items/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    order: order.id,
                    menu_item: item.id,
                    quantity: item.quantity
                }),
            });
        }

        document.getElementById('order-details').textContent = 
            `Order #${order.id} for Table ${tableId} placed successfully!`;
        new bootstrap.Modal(document.getElementById('order-modal')).show();

        cart = [];
        updateCart();

    } catch (error) {
        console.error("Error placing order:", error);
        alert("Error placing order. Please try again.");
    }
});

// ✅ Manual Refresh Button
const refreshBtn = document.getElementById('refresh-btn');
if (refreshBtn) {
    refreshBtn.addEventListener('click', async () => {
        refreshBtn.textContent = 'Refreshing...';
        await loadTables();
        await loadMenu();
        refreshBtn.textContent = 'Refresh Menu';
    });
}

// ✅ Auto load when page opens
window.onload = () => {
    console.log("Frontend connected — loading data...");
    loadTables();
    loadMenu();
};

// ✅ Debug function to check image URLs
function debugImageUrls() {
    console.log("=== DEBUG IMAGE DATA ===");
    menuItems.forEach(item => {
        console.log(`Item: ${item.name}`);
        console.log(`Raw image field:`, item.image);
        console.log(`Image type:`, typeof item.image);
        console.log(`---`);
    });
    console.log("=== END DEBUG ===");
}

// Update your loadMenu function:
async function loadMenu() {
    try {
        const response = await fetch(`${API_BASE}menu-items/`);
        if (!response.ok) throw new Error("Failed to load menu items");
        menuItems = await response.json();

        console.log("Fetched menu items:", menuItems);
        debugImageUrls(); // 👈 Add this line
        displayMenu(menuItems);
        generateCategories();
    } catch (error) {
        console.error("Error loading menu items:", error);
    }
}
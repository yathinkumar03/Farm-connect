// home.js - Homepage functionality

// Global variables
let featuredProducts = [];
let productCategories = [];

// Initialize page
document.addEventListener('DOMContentLoaded', async () => {
    // Load categories
    await loadCategories();
    
    // Load featured products
    await loadFeaturedProducts();
    
    // Setup event listeners
    setupEventListeners();
    
    // Update auth state
    updateAuthState();
    
    // Update cart count if user is logged in as buyer
    if (utils.isLoggedIn() && utils.isBuyer()) {
        document.getElementById('cartCount').textContent = cart.count();
    }
});

// Load product categories
const loadCategories = async () => {
    try {
        // Show loading state
        document.getElementById('categoriesContainer').innerHTML = `
            <div class="text-center col-12 py-4">
                <div class="spinner-border text-success" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <p class="mt-2 mb-0">Loading categories...</p>
            </div>
        `;
        
        // Fetch categories
        const response = await fetch(`${API_BASE_URL}/products/categories`);
        if (!response.ok) {
            throw new Error('Failed to load categories');
        }
        
        productCategories = await response.json();
        
        // Render categories
        renderCategories();
        
    } catch (error) {
        console.error('Error loading categories:', error);
        document.getElementById('categoriesContainer').innerHTML = `
            <div class="text-center col-12 py-4">
                <p class="text-danger mb-2"><i class="fas fa-exclamation-circle me-2"></i>Failed to load categories</p>
                <button class="btn btn-sm btn-outline-success" onclick="loadCategories()">
                    <i class="fas fa-sync-alt me-2"></i>Try Again
                </button>
            </div>
        `;
    }
};

// Render categories
const renderCategories = () => {
    const container = document.getElementById('categoriesContainer');
    container.innerHTML = '';
    
    // Define icon map for categories
    const iconMap = {
        'Fruits': 'fas fa-apple-alt',
        'Vegetables': 'fas fa-carrot',
        'Dairy': 'fas fa-cheese',
        'Poultry': 'fas fa-egg',
        'Grains': 'fas fa-wheat',
        'Herbs': 'fas fa-leaf',
        'Spices': 'fas fa-pepper-hot'
    };
    
    // Display categories (use first 4 or all if less than 4)
    const displayCategories = productCategories.slice(0, 4);
    
    displayCategories.forEach(category => {
        const icon = iconMap[category.category_name] || 'fas fa-seedling';
        
        const categoryCard = document.createElement('div');
        categoryCard.className = 'col-6 col-md-4 col-lg-3';
        categoryCard.innerHTML = `
            <a href="marketplace.html?category=${category.category_id}" class="category-card text-decoration-none">
                <div class="card text-center h-100">
                    <div class="category-icon">
                        <i class="${icon} fa-3x text-success"></i>
                    </div>
                    <div class="card-body">
                        <h5 class="card-title">${category.category_name}</h5>
                        <p class="card-text text-muted">${category.description || `Fresh ${category.category_name.toLowerCase()}`}</p>
                    </div>
                </div>
            </a>
        `;
        
        container.appendChild(categoryCard);
    });
};

// Load featured products
const loadFeaturedProducts = async () => {
    try {
        // Show loading state
        document.getElementById('featuredProductsContainer').innerHTML = `
            <div class="text-center col-12 py-4">
                <div class="spinner-border text-success" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <p class="mt-2 mb-0">Loading featured products...</p>
            </div>
        `;
        
        // Fetch featured products (in a real app, you'd have an endpoint for featured products)
        // For now, we'll just get all products and take the first few
        const response = await fetch(`${API_BASE_URL}/inventory?is_active=true&limit=4`);
        if (!response.ok) {
            throw new Error('Failed to load products');
        }
        
        featuredProducts = await response.json();
        
        // Render featured products
        renderFeaturedProducts();
        
    } catch (error) {
        console.error('Error loading featured products:', error);
        document.getElementById('featuredProductsContainer').innerHTML = `
            <div class="text-center col-12 py-4">
                <p class="text-danger mb-2"><i class="fas fa-exclamation-circle me-2"></i>Failed to load featured products</p>
                <button class="btn btn-sm btn-outline-success" onclick="loadFeaturedProducts()">
                    <i class="fas fa-sync-alt me-2"></i>Try Again
                </button>
            </div>
        `;
    }
};

// Render featured products
const renderFeaturedProducts = () => {
    const container = document.getElementById('featuredProductsContainer');
    container.innerHTML = '';
    
    // If no products
    if (featuredProducts.length === 0) {
        container.innerHTML = `
            <div class="text-center col-12 py-4">
                <p class="text-muted">No featured products available at the moment.</p>
            </div>
        `;
        return;
    }
    
    // Display featured products
    featuredProducts.forEach(product => {
        const productInfo = product.Products || {};
        const farmerInfo = product.FarmerProfiles || {};
        
        const productCard = document.createElement('div');
        productCard.className = 'col-md-6 col-lg-3';
        productCard.innerHTML = `
            <div class="card product-card h-100">
                <div class="product-badge bg-success">Fresh</div>
                <img src="${productInfo.image_url || 'https://via.placeholder.com/300x200'}" class="card-img-top" alt="${productInfo.product_name}" style="height: 180px; object-fit: cover;">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <h5 class="card-title mb-0">${productInfo.product_name || 'Product'}</h5>
                        <span class="badge bg-light text-dark">Grade ${product.quality_grade}</span>
                    </div>
                    <p class="text-muted small mb-2">${farmerInfo.farm_name || 'Farm'}</p>
                    <div class="d-flex justify-content-between align-items-center">
                        <span class="product-price">${utils.formatCurrency(product.price_per_unit)}/${productInfo.measurement_unit || 'unit'}</span>
                        <div class="farmer-rating">
                            <i class="fas fa-star text-warning"></i>
                            <span>${farmerInfo.rating?.toFixed(1) || '0.0'}</span>
                        </div>
                    </div>
                </div>
                <div class="card-footer bg-white border-top-0">
                    <a href="product-detail.html?id=${product.inventory_id}" class="btn btn-outline-success w-100">View Details</a>
                </div>
            </div>
        `;
        
        container.appendChild(productCard);
    });
};

// Update auth state
const updateAuthState = () => {
    if (utils.isLoggedIn()) {
        // Hide auth buttons, show user menu
        document.querySelector('.auth-buttons')?.classList.add('d-none');
        const userMenu = document.querySelector('.user-menu');
        if (userMenu) {
            userMenu.classList.remove('d-none');
            const user = utils.getCurrentUser();
            userMenu.querySelector('.username').textContent = user.username;
        }
        
        // Show/hide role-specific elements
        if (utils.isFarmer()) {
            document.querySelectorAll('.farmer-only').forEach(el => el.classList.remove('d-none'));
        } else if (utils.isBuyer()) {
            document.querySelectorAll('.buyer-only').forEach(el => el.classList.remove('d-none'));
        }
    }
};

// Handle search form submission
const handleSearch = (e) => {
    e.preventDefault();
    const searchTerm = document.getElementById('searchInput').value.trim();
    
    if (searchTerm) {
        window.location.href = `marketplace.html?search=${encodeURIComponent(searchTerm)}`;
    }
};

// Setup event listeners
const setupEventListeners = () => {
    // Search form
    document.getElementById('searchForm').addEventListener('submit', handleSearch);
    
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('user');
            localStorage.removeItem('cart');
            window.location.reload();
        });
    }
};
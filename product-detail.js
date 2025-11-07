// product-detail.js - Product detail page functionality

// Global variables
let inventoryData = null;
let maxQuantity = 0;
let similarProducts = [];

// Load product details based on URL parameter
const loadProductDetails = async () => {
    try {
        // Hide any previous errors
        document.getElementById('errorDisplay').classList.add('d-none');
        
        // Show loading indicator
        document.getElementById('loadingIndicator').classList.remove('d-none');
        document.getElementById('productDetail').classList.add('d-none');
        
        // Get inventory ID from URL
        const inventoryId = utils.getUrlParam('id');
        
        if (!inventoryId) {
            throw new Error('No product ID specified');
        }
        
        // Fetch product details
        inventoryData = await api.inventory.getById(inventoryId);
        
        if (!inventoryData) {
            throw new Error('Product not found');
        }
        
        // Set max quantity
        maxQuantity = inventoryData.quantity;
        
        // Update page with product details
        updateProductDetails();
        
        // Hide loading indicator and show product
        document.getElementById('loadingIndicator').classList.add('d-none');
        document.getElementById('productDetail').classList.remove('d-none');
        
        // Load similar products
        loadSimilarProducts();
        
    } catch (error) {
        console.error('Error loading product:', error);
        
        // Hide loading indicator
        document.getElementById('loadingIndicator').classList.add('d-none');
        
        // Show error message
        document.getElementById('errorDisplay').classList.remove('d-none');
        document.getElementById('errorMessage').textContent = error.message || 'Unable to load product details';
    }
};

// Update the UI with product details
const updateProductDetails = () => {
    // Extract nested data
    const product = inventoryData.Products || {};
    const category = product.ProductCategories || {};
    const farmer = inventoryData.FarmerProfiles || {};
    
    // Set page title
    document.title = `${product.product_name} - Farm Connect`;
    
    // Update breadcrumbs
    document.getElementById('productBreadcrumb').textContent = product.product_name;
    document.getElementById('categoryBreadcrumb').textContent = category.category_name;
    document.getElementById('categoryBreadcrumb').href = `marketplace.html?category=${category.category_id}`;
    
    // Update product info
    document.getElementById('productName').textContent = product.product_name;
    document.getElementById('productDescription').textContent = product.description || 'No description available.';
    document.getElementById('productCategory').textContent = category.category_name;
    document.getElementById('measurementUnit').textContent = product.measurement_unit;
    document.getElementById('quantityUnit').textContent = product.measurement_unit;
    document.getElementById('productPrice').textContent = `${utils.formatCurrency(inventoryData.price_per_unit)}/${product.measurement_unit}`;
    
    // Update quality grade
    document.getElementById('qualityGrade').textContent = `Grade ${inventoryData.quality_grade}`;
    
    // Update harvest and availability dates
    if (inventoryData.harvest_date) {
        document.getElementById('harvestDate').textContent = `Harvested on: ${utils.formatDate(inventoryData.harvest_date)}`;
    } else {
        document.getElementById('harvestDate').classList.add('d-none');
    }
    
    document.getElementById('availableUntil').textContent = utils.formatDate(inventoryData.available_until);
    
    // Update availability info
    const availablePercentage = Math.min(100, Math.round((inventoryData.quantity / (inventoryData.quantity + 10)) * 100));
    document.getElementById('availabilityInfo').textContent = `${inventoryData.quantity} ${product.measurement_unit} available`;
    document.getElementById('availabilityProgress').style.width = `${availablePercentage}%`;
    document.getElementById('availabilityProgress').setAttribute('aria-valuenow', availablePercentage);
    
    // Update availability badge
    const today = new Date();
    const availableFrom = new Date(inventoryData.available_from);
    const availableUntil = new Date(inventoryData.available_until);
    
    if (today < availableFrom) {
        document.getElementById('availabilityBadge').textContent = 'Coming Soon';
        document.getElementById('availabilityBadge').classList.replace('bg-info', 'bg-warning');
    } else if (today > availableUntil) {
        document.getElementById('availabilityBadge').textContent = 'Out of Season';
        document.getElementById('availabilityBadge').classList.replace('bg-info', 'bg-secondary');
    } else {
        document.getElementById('availabilityBadge').textContent = 'In Season';
    }
    
    // Update farmer info
    document.getElementById('farmName').innerHTML = `By <a href="farmer-profile.html?id=${farmer.farmer_id}">${farmer.farm_name}</a>`;
    document.getElementById('farmerLink').href = `farmer-profile.html?id=${farmer.farmer_id}`;
    document.getElementById('farmerLink').textContent = farmer.farm_name;
    document.getElementById('farmerRating').innerHTML = `<i class="fas fa-star text-warning"></i> ${farmer.rating.toFixed(1)}`;
    document.getElementById('farmLocation').textContent = farmer.location;
    
    // Update farmer detail section
    document.getElementById('farmerDetailName').textContent = farmer.farm_name;
    document.getElementById('farmerLocation').textContent = `${farmer.location}${farmer.district ? ', ' + farmer.district : ''}`;
    document.getElementById('farmerDetailRating').textContent = farmer.rating.toFixed(1);
    document.getElementById('farmerDescription').textContent = farmer.description || 'No description available.';
    document.getElementById('viewFarmerBtn').href = `farmer-profile.html?id=${farmer.farmer_id}`;
    
    // Show/hide verification badge
    if (farmer.is_verified) {
        document.getElementById('verificationBadge').classList.remove('d-none');
    } else {
        document.getElementById('verificationBadge').classList.add('d-none');
    }
    
    // Set main product image
    const mainImage = document.getElementById('mainProductImage');
    mainImage.src = product.image_url || 'https://via.placeholder.com/600x400?text=No+Image';
    mainImage.alt = product.product_name;
    
    // Initialize quantity input
    document.getElementById('quantity').max = maxQuantity;
    document.getElementById('quantity').value = 1;
};

// Load similar products
const loadSimilarProducts = async () => {
    try {
        if (!inventoryData || !inventoryData.Products) return;
        
        // Get product category ID
        const categoryId = inventoryData.Products.category_id;
        
        // Search for products in the same category
        const products = await api.inventory.search({ 
            category: categoryId,
            limit: 4
        });
        
        similarProducts = products.filter(product => product.inventory_id !== inventoryData.inventory_id);
        
        // If not enough products, just use the first 4
        if (similarProducts.length === 0) {
            similarProducts = products.slice(0, 4);
        }
        
        // Render similar products
        renderSimilarProducts();
        
    } catch (error) {
        console.error('Error loading similar products:', error);
        
        // Hide similar products section if error
        document.getElementById('similarProductsContainer').innerHTML = '';
    }
};

// Render similar products
const renderSimilarProducts = () => {
    const container = document.getElementById('similarProductsContainer');
    container.innerHTML = '';
    
    // If no similar products
    if (similarProducts.length === 0) {
        container.innerHTML = '<div class="col-12 text-center">No similar products found.</div>';
        return;
    }
    
    // Generate HTML for each product
    similarProducts.slice(0, 4).forEach(product => {
        // Extract data
        const productName = product.Products?.product_name || 'Product';
        const measurement = product.Products?.measurement_unit || 'unit';
        const farmName = product.FarmerProfiles?.farm_name || 'Farm';
        const rating = product.FarmerProfiles?.rating || 0;
        
        const productCard = document.createElement('div');
        productCard.className = 'col-md-6 col-lg-3';
        productCard.innerHTML = `
            <div class="card product-card h-100">
                <div class="product-badge bg-success">Fresh</div>
                <img src="${product.Products?.image_url || 'https://via.placeholder.com/300x200'}" class="card-img-top" alt="${productName}">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <h5 class="card-title mb-0">${productName}</h5>
                        <span class="badge bg-light text-dark">Grade ${product.quality_grade}</span>
                    </div>
                    <p class="text-muted small mb-2">${farmName}</p>
                    <div class="d-flex justify-content-between align-items-center">
                        <span class="product-price">${utils.formatCurrency(product.price_per_unit)}/${measurement}</span>
                        <div class="farmer-rating">
                            <i class="fas fa-star text-warning"></i>
                            <span>${rating.toFixed(1)}</span>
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

// Handle quantity input change
const handleQuantityChange = () => {
    const quantityInput = document.getElementById('quantity');
    const quantity = parseInt(quantityInput.value);
    const errorMessage = document.getElementById('quantityError');
    
    // Validate quantity
    if (isNaN(quantity) || quantity < 1) {
        quantityInput.value = 1;
    } else if (quantity > maxQuantity) {
        quantityInput.value = maxQuantity;
        errorMessage.classList.remove('d-none');
        
        // Hide error message after 3 seconds
        setTimeout(() => {
            errorMessage.classList.add('d-none');
        }, 3000);
    } else {
        errorMessage.classList.add('d-none');
    }
};

// Handle add to cart button click
const handleAddToCart = () => {
    try {
        // Check if user is logged in
        if (!utils.isLoggedIn()) {
            window.location.href = `login.html?redirect=${encodeURIComponent(window.location.href)}`;
            return;
        }
        
        // Check if user is a buyer
        if (!utils.isBuyer()) {
            alert('Only buyers can add items to cart');
            return;
        }
        
        // Get quantity
        const quantity = parseInt(document.getElementById('quantity').value);
        
        // Validate quantity
        if (isNaN(quantity) || quantity < 1 || quantity > maxQuantity) {
            handleQuantityChange();
            return;
        }
        
        // Add to cart
        const product = inventoryData.Products;
        const item = {
            inventory_id: inventoryData.inventory_id,
            product_id: product.product_id,
            product_name: product.product_name,
            image_url: product.image_url,
            price: inventoryData.price_per_unit,
            quantity: quantity,
            unit: product.measurement_unit,
            farmer_id: inventoryData.farmer_id,
            farm_name: inventoryData.FarmerProfiles.farm_name
        };
        
        cart.add(item);
        
        // Update cart count in navbar
        const cartCountElement = document.getElementById('cartCount');
        if (cartCountElement) {
            cartCountElement.textContent = cart.count();
        }
        
        // Show success toast
        const toastEl = document.getElementById('addToCartToast');
        const toast = new bootstrap.Toast(toastEl);
        toast.show();
        
    } catch (error) {
        console.error('Error adding to cart:', error);
        alert('Failed to add product to cart');
    }
};

// Handle buy now button click
const handleBuyNow = () => {
    handleAddToCart();
    window.location.href = 'cart.html?checkout=true';
};

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
    // Load product details
    loadProductDetails();
    
    // Set up quantity controls
    document.getElementById('quantity').addEventListener('change', handleQuantityChange);
    document.getElementById('quantity').addEventListener('input', handleQuantityChange);
    
    document.getElementById('increaseQuantity').addEventListener('click', () => {
        const quantityInput = document.getElementById('quantity');
        const currentValue = parseInt(quantityInput.value);
        if (!isNaN(currentValue) && currentValue < maxQuantity) {
            quantityInput.value = currentValue + 1;
        }
        handleQuantityChange();
    });
    
    document.getElementById('decreaseQuantity').addEventListener('click', () => {
        const quantityInput = document.getElementById('quantity');
        const currentValue = parseInt(quantityInput.value);
        if (!isNaN(currentValue) && currentValue > 1) {
            quantityInput.value = currentValue - 1;
        }
        handleQuantityChange();
    });
    
    // Set up add to cart and buy now buttons
    document.getElementById('addToCartBtn').addEventListener('click', handleAddToCart);
    document.getElementById('buyNowBtn').addEventListener('click', handleBuyNow);
    
    // Show cart button if user is logged in as buyer
    if (utils.isLoggedIn() && utils.isBuyer()) {
        document.getElementById('cartBtn').classList.remove('d-none');
    }
});
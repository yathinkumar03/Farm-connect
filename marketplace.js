// marketplace.js - Marketplace page functionality

// State management
let state = {
    products: [],
    categories: [],
    locations: [],
    filters: {
        category: [],
        quality: [],
        location: '',
        minPrice: '',
        maxPrice: ''
    },
    sort: 'relevance',
    page: 1,
    itemsPerPage: 12,
    totalItems: 0
};

// Load products with filtering and pagination
const loadProducts = async () => {
    try {
        // Show loading state
        document.getElementById('productsContainer').innerHTML = '<div class="col-12 text-center py-5"><div class="spinner-border text-success" role="status"><span class="visually-hidden">Loading...</span></div></div>';
        
        // Build query parameters
        const queryParams = {};
        
        // Add category filter
        if (state.filters.category.length > 0) {
            queryParams.category = state.filters.category.join(',');
        }
        
        // Add quality filter
        if (state.filters.quality.length > 0) {
            queryParams.quality = state.filters.quality.join(',');
        }
        
        // Add location filter
        if (state.filters.location) {
            queryParams.location = state.filters.location;
        }
        
        // Add price range
        if (state.filters.minPrice) {
            queryParams.min_price = state.filters.minPrice;
        }
        
        if (state.filters.maxPrice) {
            queryParams.max_price = state.filters.maxPrice;
        }
        
        // Add sort parameter
        if (state.sort) {
            queryParams.sort = state.sort;
        }
        
        // Add pagination
        queryParams.page = state.page;
        queryParams.limit = state.itemsPerPage;
        
        // Add search term if present
        const searchTerm = utils.getUrlParam('search');
        if (searchTerm) {
            queryParams.term = searchTerm;
            // Update search box
            document.getElementById('searchInput').value = searchTerm;
        }
        
        // Search for products
        const data = await api.inventory.search(queryParams);
        
        // Update state
        state.products = data || [];
        state.totalItems = data.length;
        
        // Render products
        renderProducts();
        
    } catch (error) {
        console.error('Error loading products:', error);
        document.getElementById('productsContainer').innerHTML = `
            <div class="col-12 text-center py-5">
                <div class="alert alert-danger">
                    <i class="fas fa-exclamation-circle me-2"></i>
                    Failed to load products. Please try again.
                </div>
                <button class="btn btn-outline-success mt-3" onclick="loadProducts()">
                    <i class="fas fa-sync-alt me-2"></i>Retry
                </button>
            </div>
        `;
    }
};

// Render products to the page
const renderProducts = () => {
    const container = document.getElementById('productsContainer');
    
    // Clear container
    container.innerHTML = '';
    
    // Update product count
    document.getElementById('productCount').textContent = state.totalItems;
    
    // If no products found
    if (state.products.length === 0) {
        container.innerHTML = `
            <div class="col-12 text-center py-5">
                <div class="alert alert-info">
                    <i class="fas fa-info-circle me-2"></i>
                    No products found matching your criteria.
                </div>
                <button class="btn btn-outline-success mt-3" onclick="resetFilters()">
                    <i class="fas fa-filter me-2"></i>Reset Filters
                </button>
            </div>
        `;
        return;
    }
    
    // Generate HTML for each product
    state.products.forEach(product => {
        // Extract data from nested objects
        const productName = product.Products?.product_name || 'Product Name';
        const measurement = product.Products?.measurement_unit || 'unit';
        const farmName = product.FarmerProfiles?.farm_name || 'Farm';
        const rating = product.FarmerProfiles?.rating || 0;
        
        const productCard = document.createElement('div');
        productCard.className = 'col-md-6 col-lg-4';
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
    
    // Render pagination
    renderPagination();
};

// Render pagination controls
const renderPagination = () => {
    const totalPages = Math.ceil(state.totalItems / state.itemsPerPage);
    const paginationEl = document.getElementById('pagination');
    
    // Clear container
    paginationEl.innerHTML = '';
    
    // Don't show pagination if only one page
    if (totalPages <= 1) {
        return;
    }
    
    // Previous button
    const prevBtn = document.createElement('li');
    prevBtn.className = `page-item ${state.page === 1 ? 'disabled' : ''}`;
    prevBtn.innerHTML = `<a class="page-link" href="#" aria-label="Previous"><span aria-hidden="true">&laquo;</span></a>`;
    prevBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (state.page > 1) {
            state.page--;
            loadProducts();
            window.scrollTo(0, 0);
        }
    });
    paginationEl.appendChild(prevBtn);
    
    // Page numbers
    const startPage = Math.max(1, state.page - 2);
    const endPage = Math.min(totalPages, state.page + 2);
    
    for (let i = startPage; i <= endPage; i++) {
        const pageBtn = document.createElement('li');
        pageBtn.className = `page-item ${i === state.page ? 'active' : ''}`;
        pageBtn.innerHTML = `<a class="page-link" href="#">${i}</a>`;
        pageBtn.addEventListener('click', (e) => {
            e.preventDefault();
            state.page = i;
            loadProducts();
            window.scrollTo(0, 0);
        });
        paginationEl.appendChild(pageBtn);
    }
    
    // Next button
    const nextBtn = document.createElement('li');
    nextBtn.className = `page-item ${state.page === totalPages ? 'disabled' : ''}`;
    nextBtn.innerHTML = `<a class="page-link" href="#" aria-label="Next"><span aria-hidden="true">&raquo;</span></a>`;
    nextBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (state.page < totalPages) {
            state.page++;
            loadProducts();
            window.scrollTo(0, 0);
        }
    });
    paginationEl.appendChild(nextBtn);
};

// Load categories for filter
const loadCategories = async () => {
    try {
        const categories = await api.categories.getAll();
        state.categories = categories || [];
        
        // Render categories in filter
        const categoriesContainer = document.getElementById('categoriesFilter');
        categoriesContainer.innerHTML = '';
        
        categories.forEach(category => {
            const checkbox = document.createElement('div');
            checkbox.className = 'form-check';
            checkbox.innerHTML = `
                <input class="form-check-input category-filter" type="checkbox" value="${category.category_id}" id="category${category.category_id}">
                <label class="form-check-label" for="category${category.category_id}">
                    ${category.category_name}
                </label>
            `;
            categoriesContainer.appendChild(checkbox);
        });
        
        // Check category from URL parameter, if any
        const categoryParam = utils.getUrlParam('category');
        if (categoryParam) {
            document.getElementById(`category${categoryParam}`)?.click();
        }
        
        // Set up event listeners for category filters
        document.querySelectorAll('.category-filter').forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                // Update filter state
                const categoryId = checkbox.value;
                if (checkbox.checked) {
                    if (!state.filters.category.includes(categoryId)) {
                        state.filters.category.push(categoryId);
                    }
                } else {
                    state.filters.category = state.filters.category.filter(id => id !== categoryId);
                }
                
                // Reset to first page and reload
                state.page = 1;
                loadProducts();
            });
        });
        
    } catch (error) {
        console.error('Error loading categories:', error);
    }
};

// Load unique locations for filter
const loadLocations = async () => {
    try {
        // This would ideally come from an API endpoint, but we'll mock it for now
        const locations = ['Bangalore', 'Mumbai', 'Delhi', 'Chennai', 'Hyderabad', 'Kolkata', 'Pune'];
        state.locations = locations;
        
        // Render locations in filter
        const locationFilter = document.getElementById('locationFilter');
        locationFilter.innerHTML = '<option value="">All Locations</option>';
        
        locations.forEach(location => {
            locationFilter.innerHTML += `<option value="${location}">${location}</option>`;
        });
        
        // Set up event listener
        locationFilter.addEventListener('change', () => {
            state.filters.location = locationFilter.value;
            state.page = 1;
            loadProducts();
        });
        
    } catch (error) {
        console.error('Error loading locations:', error);
    }
};

// Set up event listeners for filters
const setupFilters = () => {
    // Quality grade filters
    document.querySelectorAll('[id^="grade"]').forEach(checkbox => {
        checkbox.addEventListener('change', () => {
            const grade = checkbox.value;
            if (checkbox.checked) {
                if (!state.filters.quality.includes(grade)) {
                    state.filters.quality.push(grade);
                }
            } else {
                state.filters.quality = state.filters.quality.filter(g => g !== grade);
            }
            
            state.page = 1;
            loadProducts();
        });
    });
    
    // Price range
    const minPriceInput = document.getElementById('minPrice');
    const maxPriceInput = document.getElementById('maxPrice');
    
    // Filter form submission
    document.getElementById('filterForm').addEventListener('submit', (e) => {
        e.preventDefault();
        
        state.filters.minPrice = minPriceInput.value;
        state.filters.maxPrice = maxPriceInput.value;
        state.page = 1;
        loadProducts();
    });
    
    // Sort option
    document.getElementById('sortOption').addEventListener('change', (e) => {
        state.sort = e.target.value;
        state.page = 1;
        loadProducts();
    });
    
    // Search form
    document.getElementById('searchForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const searchTerm = document.getElementById('searchInput').value.trim();
        
        // Update URL without reloading the page
        const url = new URL(window.location);
        if (searchTerm) {
            url.searchParams.set('search', searchTerm);
        } else {
            url.searchParams.delete('search');
        }
        window.history.pushState({}, '', url);
        
        state.page = 1;
        loadProducts();
    });
};

// Reset all filters
const resetFilters = () => {
    // Reset state
    state.filters = {
        category: [],
        quality: [],
        location: '',
        minPrice: '',
        maxPrice: ''
    };
    state.sort = 'relevance';
    state.page = 1;
    
    // Reset UI
    document.querySelectorAll('[id^="category"]').forEach(checkbox => {
        checkbox.checked = false;
    });
    
    document.querySelectorAll('[id^="grade"]').forEach(checkbox => {
        checkbox.checked = false;
    });
    
    document.getElementById('locationFilter').value = '';
    document.getElementById('minPrice').value = '';
    document.getElementById('maxPrice').value = '';
    document.getElementById('sortOption').value = 'relevance';
    
    // Reload products
    loadProducts();
};

// Initialize page
document.addEventListener('DOMContentLoaded', async () => {
    // Load categories
    await loadCategories();
    
    // Load locations
    await loadLocations();
    
    // Setup filters
    setupFilters();
    
    // Load products
    loadProducts();
});
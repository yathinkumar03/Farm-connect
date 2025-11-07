// farmers.js - Farmers listing page functionality

// Global variables
let farmersData = [];
let filteredFarmers = [];
let currentPage = 1;
let itemsPerPage = 9; // 3x3 grid
let totalPages = 0;
let filters = {
    location: '',
    productTypes: [],
    farmingPractices: [],
    minRating: 0
};
let searchTerm = '';
let sortOption = 'rating';

// Initialize page
document.addEventListener('DOMContentLoaded', async () => {
    // Load farmers data
    await loadFarmers();
    
    // Setup event listeners
    setupEventListeners();
    
    // Update cart count if user is logged in as buyer
    if (utils.isLoggedIn() && utils.isBuyer()) {
        document.getElementById('cartCount').textContent = cart.count();
    }
});

// Load farmers data
const loadFarmers = async () => {
    try {
        // Show loading state
        document.getElementById('loadingState').classList.remove('d-none');
        document.getElementById('farmersList').classList.add('d-none');
        document.getElementById('emptyState').classList.add('d-none');
        document.getElementById('errorState').classList.add('d-none');
        
        // This would be a real API call in a production app
        // For now, we'll simulate it with mock data
        await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API delay
        
        // Mock farmers data
        farmersData = [
            {
                farmer_id: 1,
                farm_name: "Green Valley Farms",
                location: "Bangalore",
                district: "Bengaluru Rural",
                state: "Karnataka",
                rating: 4.8,
                reviews_count: 45,
                profile_image: "https://via.placeholder.com/300?text=Farm+1",
                description: "We are a family-owned organic farm specializing in fresh vegetables and fruits. Our farming practices are sustainable and environmentally friendly.",
                is_verified: true,
                product_types: ["fruits", "vegetables"],
                farming_practices: ["organic", "pesticide-free"],
                popular_products: [
                    { name: "Organic Tomatoes", price: 60, unit: "kg" },
                    { name: "Fresh Spinach", price: 40, unit: "bundle" },
                    { name: "Organic Apples", price: 120, unit: "kg" }
                ],
                joined_date: "2020-03-15"
            },
            {
                farmer_id: 2,
                farm_name: "Happy Hens Farm",
                location: "Chennai",
                district: "Kanchipuram",
                state: "Tamil Nadu",
                rating: 4.6,
                reviews_count: 32,
                profile_image: "https://via.placeholder.com/300?text=Farm+2",
                description: "We raise free-range chickens and produce fresh eggs. Our hens are fed with natural grains and are not given any hormones or antibiotics.",
                is_verified: true,
                product_types: ["poultry"],
                farming_practices: ["traditional"],
                popular_products: [
                    { name: "Free-Range Eggs", price: 90, unit: "dozen" },
                    { name: "Country Chicken", price: 350, unit: "kg" }
                ],
                joined_date: "2021-01-10"
            },
            {
                farmer_id: 3,
                farm_name: "Dairy Delight",
                location: "Mumbai",
                district: "Thane",
                state: "Maharashtra",
                rating: 4.3,
                reviews_count: 28,
                profile_image: "https://via.placeholder.com/300?text=Farm+3",
                description: "We produce high-quality milk and dairy products from our happy cows. Our dairy farm follows traditional methods combined with modern hygiene standards.",
                is_verified: false,
                product_types: ["dairy"],
                farming_practices: ["traditional"],
                popular_products: [
                    { name: "Fresh Milk", price: 60, unit: "liter" },
                    { name: "Homemade Butter", price: 240, unit: "500g" },
                    { name: "Paneer", price: 300, unit: "kg" }
                ],
                joined_date: "2020-09-22"
            },
            {
                farmer_id: 4,
                farm_name: "Organic Oasis",
                location: "Delhi",
                district: "South Delhi",
                state: "Delhi",
                rating: 4.9,
                reviews_count: 56,
                profile_image: "https://via.placeholder.com/300?text=Farm+4",
                description: "We are committed to providing 100% organic produce. Our farm uses natural pest control methods and organic fertilizers to grow nutritious and tasty food.",
                is_verified: true,
                product_types: ["vegetables", "fruits", "grains"],
                farming_practices: ["organic", "pesticide-free"],
                popular_products: [
                    { name: "Organic Rice", price: 120, unit: "kg" },
                    { name: "Organic Carrots", price: 50, unit: "kg" },
                    { name: "Organic Bananas", price: 80, unit: "dozen" }
                ],
                joined_date: "2019-05-15"
            },
            {
                farmer_id: 5,
                farm_name: "Sunshine Orchards",
                location: "Hyderabad",
                district: "Rangareddy",
                state: "Telangana",
                rating: 4.5,
                reviews_count: 38,
                profile_image: "https://via.placeholder.com/300?text=Farm+5",
                description: "Our orchard specializes in a variety of fresh fruits. We follow sustainable farming practices to ensure our fruits are juicy, sweet, and healthy.",
                is_verified: true,
                product_types: ["fruits"],
                farming_practices: ["traditional", "pesticide-free"],
                popular_products: [
                    { name: "Fresh Mangoes", price: 150, unit: "kg" },
                    { name: "Sweet Oranges", price: 90, unit: "kg" },
                    { name: "Watermelons", price: 60, unit: "piece" }
                ],
                joined_date: "2020-07-10"
            },
            {
                farmer_id: 6,
                farm_name: "Green Earth Growers",
                location: "Bangalore",
                district: "Bengaluru Urban",
                state: "Karnataka",
                rating: 4.2,
                reviews_count: 25,
                profile_image: "https://via.placeholder.com/300?text=Farm+6",
                description: "We grow a variety of seasonal vegetables using natural farming methods. Our focus is on sustainability and providing fresh, local produce.",
                is_verified: false,
                product_types: ["vegetables", "grains"],
                farming_practices: ["traditional"],
                popular_products: [
                    { name: "Mixed Greens", price: 40, unit: "bundle" },
                    { name: "Local Rice", price: 75, unit: "kg" },
                    { name: "Fresh Okra", price: 60, unit: "kg" }
                ],
                joined_date: "2021-03-05"
            },
            {
                farmer_id: 7,
                farm_name: "Heritage Dairy Farm",
                location: "Pune",
                district: "Pune",
                state: "Maharashtra",
                rating: 4.7,
                reviews_count: 42,
                profile_image: "https://via.placeholder.com/300?text=Farm+7",
                description: "Our heritage farm has been in the family for generations. We specialize in quality dairy products made from the milk of our grass-fed cows.",
                is_verified: true,
                product_types: ["dairy"],
                farming_practices: ["organic", "traditional"],
                popular_products: [
                    { name: "Organic Milk", price: 70, unit: "liter" },
                    { name: "Ghee", price: 650, unit: "kg" },
                    { name: "Yogurt", price: 45, unit: "500g" }
                ],
                joined_date: "2019-11-20"
            },
            {
                farmer_id: 8,
                farm_name: "Fresh Harvest Farm",
                location: "Chandigarh",
                district: "Chandigarh",
                state: "Punjab",
                rating: 4.4,
                reviews_count: 30,
                profile_image: "https://via.placeholder.com/300?text=Farm+8",
                description: "We grow a variety of vegetables and grains on our small family farm. We use traditional farming methods passed down through generations.",
                is_verified: true,
                product_types: ["vegetables", "grains"],
                farming_practices: ["traditional"],
                popular_products: [
                    { name: "Fresh Wheat", price: 40, unit: "kg" },
                    { name: "Potatoes", price: 30, unit: "kg" },
                    { name: "Onions", price: 35, unit: "kg" }
                ],
                joined_date: "2020-02-12"
            },
            {
                farmer_id: 9,
                farm_name: "Nature's Bounty",
                location: "Coimbatore",
                district: "Coimbatore",
                state: "Tamil Nadu",
                rating: 4.1,
                reviews_count: 22,
                profile_image: "https://via.placeholder.com/300?text=Farm+9",
                description: "Our family farm focuses on growing tropical fruits and spices. We use traditional farming methods to ensure the best flavors.",
                is_verified: false,
                product_types: ["fruits"],
                farming_practices: ["traditional"],
                popular_products: [
                    { name: "Bananas", price: 60, unit: "dozen" },
                    { name: "Coconuts", price: 35, unit: "piece" },
                    { name: "Fresh Turmeric", price: 120, unit: "kg" }
                ],
                joined_date: "2021-05-18"
            },
            {
                farmer_id: 10,
                farm_name: "Himalayan Fresh",
                location: "Dehradun",
                district: "Dehradun",
                state: "Uttarakhand",
                rating: 4.8,
                reviews_count: 48,
                profile_image: "https://via.placeholder.com/300?text=Farm+10",
                description: "Our farm is located in the foothills of the Himalayas. We specialize in growing apples, pears, and other mountain fruits in a pristine environment.",
                is_verified: true,
                product_types: ["fruits"],
                farming_practices: ["organic", "pesticide-free"],
                popular_products: [
                    { name: "Himalayan Apples", price: 180, unit: "kg" },
                    { name: "Fresh Pears", price: 150, unit: "kg" },
                    { name: "Wild Honey", price: 450, unit: "kg" }
                ],
                joined_date: "2019-08-05"
            },
            {
                farmer_id: 11,
                farm_name: "Grain Masters",
                location: "Ludhiana",
                district: "Ludhiana",
                state: "Punjab",
                rating: 4.3,
                reviews_count: 26,
                profile_image: "https://via.placeholder.com/300?text=Farm+11",
                description: "We are traditional grain farmers specializing in wheat, rice, and millets. Our family has been farming for generations.",
                is_verified: true,
                product_types: ["grains"],
                farming_practices: ["traditional"],
                popular_products: [
                    { name: "Premium Wheat", price: 45, unit: "kg" },
                    { name: "Basmati Rice", price: 120, unit: "kg" },
                    { name: "Mixed Millets", price: 80, unit: "kg" }
                ],
                joined_date: "2020-06-15"
            },
            {
                farmer_id: 12,
                farm_name: "Green Thumbs",
                location: "Kolkata",
                district: "North 24 Parganas",
                state: "West Bengal",
                rating: 4.4,
                reviews_count: 31,
                profile_image: "https://via.placeholder.com/300?text=Farm+12",
                description: "We are passionate about growing fresh and nutritious vegetables. Our farm uses natural compost and follows sustainable farming practices.",
                is_verified: false,
                product_types: ["vegetables"],
                farming_practices: ["organic", "pesticide-free"],
                popular_products: [
                    { name: "Organic Brinjal", price: 60, unit: "kg" },
                    { name: "Green Chillies", price: 40, unit: "kg" },
                    { name: "Fresh Coriander", price: 20, unit: "bundle" }
                ],
                joined_date: "2021-01-25"
            }
        ];
        
        // Apply initial filtering and sorting
        applyFiltersAndSort();
        
        // Hide loading and show content
        document.getElementById('loadingState').classList.add('d-none');
        
        // Check if there are any farmers after filtering
        if (filteredFarmers.length === 0) {
            document.getElementById('emptyState').classList.remove('d-none');
        } else {
            document.getElementById('farmersList').classList.remove('d-none');
        }
        
    } catch (error) {
        console.error('Error loading farmers:', error);
        document.getElementById('loadingState').classList.add('d-none');
        document.getElementById('errorState').classList.remove('d-none');
    }
};

// Apply filters and sorting
const applyFiltersAndSort = () => {
    // Get search term and convert to lowercase for case-insensitive search
    const term = searchTerm.toLowerCase();
    
    // Filter farmers
    filteredFarmers = farmersData.filter(farmer => {
        // Search term filter
        if (term && 
            !farmer.farm_name.toLowerCase().includes(term) && 
            !farmer.location.toLowerCase().includes(term) &&
            !farmer.state.toLowerCase().includes(term)) {
            return false;
        }
        
        // Location filter
        if (filters.location && 
            farmer.location !== filters.location && 
            farmer.state !== filters.location && 
            farmer.district !== filters.location) {
            return false;
        }
        
        // Product types filter
        if (filters.productTypes.length > 0) {
            const hasMatchingProduct = filters.productTypes.some(type => 
                farmer.product_types.includes(type)
            );
            if (!hasMatchingProduct) return false;
        }
        
        // Farming practices filter
        if (filters.farmingPractices.length > 0) {
            const hasMatchingPractice = filters.farmingPractices.some(practice => 
                farmer.farming_practices.includes(practice)
            );
            if (!hasMatchingPractice) return false;
        }
        
        // Minimum rating filter
        if (filters.minRating > 0 && farmer.rating < filters.minRating) {
            return false;
        }
        
        return true;
    });
    
    // Sort farmers
    sortFarmers();
    
    // Update farmer count
    document.getElementById('farmerCount').textContent = filteredFarmers.length;
    
    // Calculate total pages
    totalPages = Math.ceil(filteredFarmers.length / itemsPerPage);
    
    // Ensure current page is valid
    if (currentPage > totalPages) {
        currentPage = Math.max(1, totalPages);
    }
    
    // Render farmers
    renderFarmers();
    
    // Render pagination
    renderPagination();
};

// Sort farmers based on selected option
const sortFarmers = () => {
    switch (sortOption) {
        case 'rating':
            filteredFarmers.sort((a, b) => b.rating - a.rating);
            break;
        case 'name':
            filteredFarmers.sort((a, b) => a.farm_name.localeCompare(b.farm_name));
            break;
        case 'location':
            filteredFarmers.sort((a, b) => a.location.localeCompare(b.location));
            break;
        case 'newest':
            filteredFarmers.sort((a, b) => new Date(b.joined_date) - new Date(a.joined_date));
            break;
        default:
            filteredFarmers.sort((a, b) => b.rating - a.rating);
    }
};

// Render farmers list
const renderFarmers = () => {
    const farmersList = document.getElementById('farmersList');
    farmersList.innerHTML = '';
    
    // Calculate start and end indices for current page
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, filteredFarmers.length);
    
    // Check if we have farmers to display
    if (filteredFarmers.length === 0) {
        document.getElementById('farmersList').classList.add('d-none');
        document.getElementById('emptyState').classList.remove('d-none');
        return;
    } else {
        document.getElementById('farmersList').classList.remove('d-none');
        document.getElementById('emptyState').classList.add('d-none');
    }
    
    // Get farmers for current page
    const currentFarmers = filteredFarmers.slice(startIndex, endIndex);
    
    // Create farmer cards
    currentFarmers.forEach(farmer => {
        const farmerCard = document.createElement('div');
        farmerCard.className = 'col-md-6 col-lg-4';
        
        // Generate farming practices badges
        let practicesBadges = '';
        if (farmer.farming_practices.includes('organic')) {
            practicesBadges += '<span class="badge bg-success me-1">Organic</span>';
        }
        if (farmer.farming_practices.includes('pesticide-free')) {
            practicesBadges += '<span class="badge bg-info me-1">Pesticide-Free</span>';
        }
        if (farmer.farming_practices.includes('traditional')) {
            practicesBadges += '<span class="badge bg-warning text-dark">Traditional</span>';
        }
        
        // Generate star rating
        const fullStars = Math.floor(farmer.rating);
        const hasHalfStar = farmer.rating % 1 >= 0.5;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
        
        let starsHtml = '';
        for (let i = 0; i < fullStars; i++) {
            starsHtml += '<i class="fas fa-star text-warning"></i>';
        }
        if (hasHalfStar) {
            starsHtml += '<i class="fas fa-star-half-alt text-warning"></i>';
        }
        for (let i = 0; i < emptyStars; i++) {
            starsHtml += '<i class="far fa-star text-warning"></i>';
        }
        
        farmerCard.innerHTML = `
            <div class="card h-100 farmer-card">
                <div class="position-relative">
                    <img src="${farmer.profile_image}" class="card-img-top" alt="${farmer.farm_name}" style="height: 200px; object-fit: cover;">
                    ${farmer.is_verified ? '<span class="position-absolute top-0 end-0 m-2 badge bg-success"><i class="fas fa-check-circle me-1"></i>Verified</span>' : ''}
                </div>
                <div class="card-body">
                    <h5 class="card-title mb-1">${farmer.farm_name}</h5>
                    <p class="text-muted small mb-2"><i class="fas fa-map-marker-alt me-1"></i>${farmer.location}, ${farmer.state}</p>
                    <div class="mb-2">
                        <div class="d-flex align-items-center">
                            <div class="me-2">
                                ${starsHtml}
                            </div>
                            <span class="small text-muted">(${farmer.reviews_count})</span>
                        </div>
                    </div>
                    <p class="card-text small mb-2">${farmer.description.length > 100 ? farmer.description.substring(0, 100) + '...' : farmer.description}</p>
                    <div class="mb-2">
                        ${practicesBadges}
                    </div>
                </div>
                <div class="card-footer bg-white border-top-0 d-flex justify-content-between align-items-center">
                    <button class="btn btn-sm btn-outline-success featured-farmer-btn" data-id="${farmer.farmer_id}">
                        <i class="fas fa-info-circle me-1"></i>Quick View
                    </button>
                    <a href="farmer-profile.html?id=${farmer.farmer_id}" class="btn btn-sm btn-success">
                        <i class="fas fa-user me-1"></i>View Profile
                    </a>
                </div>
            </div>
        `;
        
        farmersList.appendChild(farmerCard);
    });
    
    // Setup featured farmer buttons
    document.querySelectorAll('.featured-farmer-btn').forEach(button => {
        button.addEventListener('click', () => {
            const farmerId = button.getAttribute('data-id');
            openFeaturedFarmerModal(farmerId);
        });
    });
};

// Render pagination controls
const renderPagination = () => {
    const paginationEl = document.getElementById('pagination');
    paginationEl.innerHTML = '';
    
    // Don't show pagination if only one page
    if (totalPages <= 1) {
        return;
    }
    
    // Previous button
    const prevBtn = document.createElement('li');
    prevBtn.className = `page-item ${currentPage === 1 ? 'disabled' : ''}`;
    prevBtn.innerHTML = `<a class="page-link" href="#" aria-label="Previous"><span aria-hidden="true">&laquo;</span></a>`;
    prevBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (currentPage > 1) {
            currentPage--;
            renderFarmers();
            renderPagination();
            // Scroll to top of farmers list
            document.getElementById('farmersContainer').scrollIntoView();
        }
    });
    paginationEl.appendChild(prevBtn);
    
    // Page numbers
    const startPage = Math.max(1, currentPage - 2);
    const endPage = Math.min(totalPages, currentPage + 2);
    
    for (let i = startPage; i <= endPage; i++) {
        const pageBtn = document.createElement('li');
        pageBtn.className = `page-item ${i === currentPage ? 'active' : ''}`;
        pageBtn.innerHTML = `<a class="page-link" href="#">${i}</a>`;
        pageBtn.addEventListener('click', (e) => {
            e.preventDefault();
            currentPage = i;
            renderFarmers();
            renderPagination();
            // Scroll to top of farmers list
            document.getElementById('farmersContainer').scrollIntoView();
        });
        paginationEl.appendChild(pageBtn);
    }
    
    // Next button
    const nextBtn = document.createElement('li');
    nextBtn.className = `page-item ${currentPage === totalPages ? 'disabled' : ''}`;
    nextBtn.innerHTML = `<a class="page-link" href="#" aria-label="Next"><span aria-hidden="true">&raquo;</span></a>`;
    nextBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (currentPage < totalPages) {
            currentPage++;
            renderFarmers();
            renderPagination();
            // Scroll to top of farmers list
            document.getElementById('farmersContainer').scrollIntoView();
        }
    });
    paginationEl.appendChild(nextBtn);
};

// Open featured farmer modal
const openFeaturedFarmerModal = (farmerId) => {
    // Find farmer by ID
    const farmer = farmersData.find(f => f.farmer_id.toString() === farmerId.toString());
    
    if (!farmer) return;
    
    // Set modal title
    document.getElementById('featuredFarmerModalLabel').textContent = `Featured Farmer: ${farmer.farm_name}`;
    
    // Update modal content
    document.getElementById('featuredFarmerImage').src = farmer.profile_image;
    document.getElementById('featuredFarmerName').textContent = farmer.farm_name;
    document.getElementById('featuredFarmerRating').textContent = farmer.rating.toFixed(1);
    document.getElementById('featuredFarmerReviews').textContent = `(${farmer.reviews_count} reviews)`;
    document.getElementById('featuredFarmerLocation').textContent = `${farmer.location}, ${farmer.state}`;
    document.getElementById('featuredFarmerBio').textContent = farmer.description;
    
    // Update products grid
    const productsContainer = document.getElementById('featuredFarmerProducts');
    productsContainer.innerHTML = '';
    
    farmer.popular_products.forEach(product => {
        const productCol = document.createElement('div');
        productCol.className = 'col-4';
        productCol.innerHTML = `
            <div class="card h-100 small">
                <div class="card-body p-2">
                    <p class="mb-1 fw-bold">${product.name}</p>
                    <p class="mb-0 text-success">${utils.formatCurrency(product.price)}/${product.unit}</p>
                </div>
            </div>
        `;
        productsContainer.appendChild(productCol);
    });
    
    // Set profile link
    document.getElementById('viewFarmerProfileBtn').href = `farmer-profile.html?id=${farmer.farmer_id}`;
    
    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('featuredFarmerModal'));
    modal.show();
};

// Handle search form submission
const handleSearch = (e) => {
    e.preventDefault();
    searchTerm = document.getElementById('searchInput').value.trim();
    currentPage = 1;
    applyFiltersAndSort();
};

// Handle filter form submission
const handleFilter = (e) => {
    e.preventDefault();
    
    // Get location filter
    filters.location = document.getElementById('locationFilter').value;
    
    // Get product types filter
    filters.productTypes = [];
    document.querySelectorAll('#productTypesFilter input:checked').forEach(checkbox => {
        filters.productTypes.push(checkbox.value);
    });
    
    // Get farming practices filter
    filters.farmingPractices = [];
    document.querySelectorAll('input[id$="Practice"]:checked').forEach(checkbox => {
        filters.farmingPractices.push(checkbox.value);
    });
    
    // Get minimum rating filter
    const ratingRadio = document.querySelector('input[name="ratingFilter"]:checked');
    filters.minRating = parseInt(ratingRadio.value);
    
    // Reset to first page and apply filters
    currentPage = 1;
    applyFiltersAndSort();
};

// Reset all filters
const resetFilters = () => {
    // Reset filter form
    document.getElementById('filterForm').reset();
    
    // Clear search input
    document.getElementById('searchInput').value = '';
    searchTerm = '';
    
    // Reset filter values
    filters = {
        location: '',
        productTypes: [],
        farmingPractices: [],
        minRating: 0
    };
    
    // Reset to first page and apply filters
    currentPage = 1;
    applyFiltersAndSort();
};

// Setup event listeners
const setupEventListeners = () => {
    // Search form
    document.getElementById('searchForm').addEventListener('submit', handleSearch);
    
    // Filter form
    document.getElementById('filterForm').addEventListener('submit', handleFilter);
    
    // Reset filters button
    document.getElementById('resetFiltersBtn').addEventListener('click', resetFilters);
    
    // Clear filters button (in empty state)
    document.getElementById('clearFiltersBtn').addEventListener('click', resetFilters);
    
    // Retry button
    document.getElementById('retryBtn').addEventListener('click', loadFarmers);
    
    // Sort option change
    document.getElementById('sortOption').addEventListener('change', (e) => {
        sortOption = e.target.value;
        applyFiltersAndSort();
    });
};
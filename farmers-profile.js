// farmer-profile.js - Farmer profile page functionality

// Global variables
let farmerId = null;
let farmerData = null;
let farmerProducts = [];
let farmerReviews = [];
let currentProductFilter = 'all';

// Initialize page
document.addEventListener('DOMContentLoaded', async () => {
    // Get farmer ID from URL
    farmerId = utils.getUrlParam('id');
    
    if (!farmerId) {
        showError('No farmer ID specified');
        return;
    }
    
    // Load farmer data
    await loadFarmerProfile();
    
    // Setup event listeners
    setupEventListeners();
    
    // Update cart count if user is logged in as buyer
    if (utils.isLoggedIn() && utils.isBuyer()) {
        document.getElementById('cartCount').textContent = cart.count();
    }
});

// Load farmer profile data
const loadFarmerProfile = async () => {
    try {
        // Show loading state
        document.getElementById('farmerProfileLoading').classList.remove('d-none');
        document.getElementById('farmerProfileContent').classList.add('d-none');
        document.getElementById('farmerContentLoading').classList.remove('d-none');
        document.getElementById('farmerContent').classList.add('d-none');
        document.getElementById('errorDisplay').classList.add('d-none');
        
        // Fetch farmer data
        const response = await fetch(`${API_BASE_URL}/farmers/${farmerId}`);
        if (!response.ok) {
            throw new Error('Failed to load farmer profile');
        }
        
        farmerData = await response.json();
        
        // Update page title
        document.title = `${farmerData.farm_name} - Farm Connect`;
        
        // Update farmer profile
        updateFarmerProfile();
        
        // Load farmer products
        await loadFarmerProducts();
        
        // Load farmer reviews
        await loadFarmerReviews();
        
        // Hide loading and show content
        document.getElementById('farmerProfileLoading').classList.add('d-none');
        document.getElementById('farmerProfileContent').classList.remove('d-none');
        document.getElementById('farmerContentLoading').classList.add('d-none');
        document.getElementById('farmerContent').classList.remove('d-none');
        
    } catch (error) {
        console.error('Error loading farmer profile:', error);
        showError(error.message || 'Failed to load farmer profile');
    }
};

// Update farmer profile with data
const updateFarmerProfile = () => {
    // Basic information
    document.getElementById('farmerName').textContent = farmerData.farm_name;
    document.getElementById('farmerLocation').textContent = 
        `${farmerData.location}${farmerData.district ? ', ' + farmerData.district : ''}${farmerData.state ? ', ' + farmerData.state : ''}`;
    document.getElementById('farmerRating').textContent = farmerData.rating ? farmerData.rating.toFixed(1) : 'N/A';
    
    // Show/hide verification badge
    if (farmerData.is_verified) {
        document.getElementById('verificationBadge').classList.remove('d-none');
    } else {
        document.getElementById('verificationBadge').classList.add('d-none');
    }
    
    // Set profile image
    const profileImage = document.getElementById('farmerImage');
    profileImage.src = farmerData.profile_image || 'https://via.placeholder.com/150?text=Farm';
    profileImage.alt = farmerData.farm_name;
    
    // Set farming since (placeholder - would come from API in a real app)
    document.getElementById('farmingSince').textContent = '2019';
    
    // Set contact information
    document.getElementById('farmerEmail').textContent = farmerData.email || 'Not provided';
    document.getElementById('farmerPhone').textContent = farmerData.phone || 'Not provided';
    document.getElementById('farmerFullAddress').textContent = 
        `${farmerData.address || ''}, ${farmerData.location}, ${farmerData.state || ''}, ${farmerData.pincode || ''}`;
    
    // Set farm description
    document.getElementById('farmerDescription').textContent = 
        farmerData.description || 'No description available for this farm.';
    
    // Set farming practices (placeholder - would come from API in a real app)
    document.getElementById('farmingPracticesDescription').textContent = 
        'We practice traditional farming methods with minimal use of chemicals. Our focus is on sustainable agriculture and providing fresh, quality produce to our customers.';
    
    // Update farming practice badges (placeholder - would come from API)
    document.getElementById('organicBadge').classList.remove('d-none');
    document.getElementById('pesticideFreeBadge').classList.remove('d-none');
    document.getElementById('traditionalBadge').classList.remove('d-none');
};

// Load farmer's products
const loadFarmerProducts = async () => {
    try {
        // Show loading state
        document.getElementById('productsContainer').innerHTML = `
            <div class="text-center py-4">
                <div class="spinner-border text-success" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <p class="mt-2 mb-0">Loading products...</p>
            </div>
        `;
        
        // Fetch farmer's inventory items
        const response = await fetch(`${API_BASE_URL}/inventory/farmer/${farmerId}`);
        if (!response.ok) {
            throw new Error('Failed to load farmer products');
        }
        
        farmerProducts = await response.json();
        
        // Render products
        renderFarmerProducts();
        
    } catch (error) {
        console.error('Error loading farmer products:', error);
        document.getElementById('productsContainer').innerHTML = `
            <div class="text-center py-4">
                <p class="text-danger mb-2"><i class="fas fa-exclamation-circle me-2"></i>Failed to load products</p>
                <button class="btn btn-sm btn-outline-success" onclick="loadFarmerProducts()">
                    <i class="fas fa-sync-alt me-2"></i>Try Again
                </button>
            </div>
        `;
    }
};

// Render farmer's products
const renderFarmerProducts = () => {
    const productsList = document.getElementById('productsList');
    productsList.innerHTML = '';
    
    // Filter products based on current filter
    let filteredProducts = farmerProducts;
    
    if (currentProductFilter !== 'all') {
        filteredProducts = farmerProducts.filter(product => {
            const categoryName = product.Products?.ProductCategories?.category_name?.toLowerCase() || '';
            return categoryName.includes(currentProductFilter);
        });
    }
    
    // Check if there are any products
    if (filteredProducts.length === 0) {
        document.getElementById('noProductsMessage').classList.remove('d-none');
        productsList.classList.add('d-none');
        return;
    }
    
    // Hide no products message and show products list
    document.getElementById('noProductsMessage').classList.add('d-none');
    productsList.classList.remove('d-none');
    
    // Render each product
    filteredProducts.forEach(product => {
        const productInfo = product.Products || {};
        const category = productInfo.ProductCategories || {};
        
        const productCard = document.createElement('div');
        productCard.className = 'col-md-6 col-lg-4';
        productCard.innerHTML = `
            <div class="card product-card h-100">
                <div class="product-badge bg-success">Fresh</div>
                <img src="${productInfo.image_url || 'https://via.placeholder.com/300x200?text=Product'}" class="card-img-top" alt="${productInfo.product_name}" style="height: 180px; object-fit: cover;">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <h5 class="card-title mb-0">${productInfo.product_name || 'Product'}</h5>
                        <span class="badge bg-light text-dark">Grade ${product.quality_grade}</span>
                    </div>
                    <p class="text-muted small mb-2">${category.category_name || 'Uncategorized'}</p>
                    <div class="d-flex justify-content-between align-items-center">
                        <span class="product-price">${utils.formatCurrency(product.price_per_unit)}/${productInfo.measurement_unit || 'unit'}</span>
                        <small class="text-muted">${product.quantity} ${productInfo.measurement_unit || 'units'} available</small>
                    </div>
                </div>
                <div class="card-footer bg-white border-top-0">
                    <a href="product-detail.html?id=${product.inventory_id}" class="btn btn-outline-success w-100">View Details</a>
                </div>
            </div>
        `;
        
        productsList.appendChild(productCard);
    });
};

// Load farmer's reviews
const loadFarmerReviews = async () => {
    try {
        // Show loading state
        document.getElementById('reviewsContainer').innerHTML = `
            <div class="text-center py-4">
                <div class="spinner-border text-success" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <p class="mt-2 mb-0">Loading reviews...</p>
            </div>
        `;
        
        // Fetch farmer reviews (this would be a real API call in a production app)
        // For now, we'll use mock data
        await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API delay
        
        farmerReviews = [
            {
                review_id: 1,
                reviewer_name: 'Priya Sharma',
                rating: 5,
                comment: 'The produce from this farm is always fresh and delicious. The tomatoes are especially good!',
                review_date: '2023-05-15T10:30:00Z'
            },
            {
                review_id: 2,
                reviewer_name: 'Rajesh Kumar',
                rating: 4,
                comment: 'Good quality products and reliable delivery. Would recommend.',
                review_date: '2023-04-22T14:15:00Z'
            },
            {
                review_id: 3,
                reviewer_name: 'Ananya Patel',
                rating: 5,
                comment: 'Amazing organic vegetables. You can taste the difference!',
                review_date: '2023-03-30T09:45:00Z'
            }
        ];
        
        // Update reviews count in profile
        document.getElementById('reviewsCount').textContent = `(${farmerReviews.length} reviews)`;
        
        // Render reviews
        renderFarmerReviews();
        
    } catch (error) {
        console.error('Error loading farmer reviews:', error);
        document.getElementById('reviewsContainer').innerHTML = `
            <div class="text-center py-4">
                <p class="text-danger mb-2"><i class="fas fa-exclamation-circle me-2"></i>Failed to load reviews</p>
                <button class="btn btn-sm btn-outline-success" onclick="loadFarmerReviews()">
                    <i class="fas fa-sync-alt me-2"></i>Try Again
                </button>
            </div>
        `;
    }
};

// Render farmer's reviews
const renderFarmerReviews = () => {
    const reviewsList = document.getElementById('reviewsList');
    reviewsList.innerHTML = '';
    
    // Check if there are any reviews
    if (farmerReviews.length === 0) {
        document.getElementById('noReviewsMessage').classList.remove('d-none');
        reviewsList.classList.add('d-none');
        return;
    }
    
    // Hide no reviews message and show reviews list
    document.getElementById('noReviewsMessage').classList.add('d-none');
    reviewsList.classList.remove('d-none');
    
    // Show only first 3 reviews in the sidebar
    const displayReviews = farmerReviews.slice(0, 3);
    
    // Render each review
    displayReviews.forEach(review => {
        const reviewItem = document.createElement('div');
        reviewItem.className = 'review-item p-3';
        
        // Generate stars HTML
        const starsHtml = generateStarsHtml(review.rating);
        
        // Format date
        const reviewDate = new Date(review.review_date);
        const formattedDate = reviewDate.toLocaleDateString('en-IN', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        });
        
        reviewItem.innerHTML = `
            <div class="d-flex justify-content-between align-items-center mb-2">
                <div class="reviewer-info">
                    <div>
                        <h6 class="mb-0">${review.reviewer_name}</h6>
                        <div class="text-warning">
                            ${starsHtml}
                        </div>
                    </div>
                </div>
                <small class="text-muted">${formattedDate}</small>
            </div>
            <p class="mb-0">${review.comment}</p>
        `;
        
        reviewsList.appendChild(reviewItem);
    });
    
    // Update all reviews modal
    updateReviewsModal();
};

// Update reviews modal with all reviews
const updateReviewsModal = () => {
    // Update reviews count
    document.getElementById('totalReviews').textContent = farmerReviews.length;
    
    // Calculate average rating
    const totalRating = farmerReviews.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = totalRating / farmerReviews.length;
    document.getElementById('averageRating').textContent = averageRating.toFixed(1);
    
    // Count ratings by star level
    const ratingCounts = {
        1: 0,
        2: 0,
        3: 0,
        4: 0,
        5: 0
    };
    
    farmerReviews.forEach(review => {
        ratingCounts[review.rating]++;
    });
    
    // Update star counts and bars
    for (let i = 1; i <= 5; i++) {
        document.getElementById(`${getStarText(i)}StarCount`).textContent = ratingCounts[i];
        
        const percentage = (ratingCounts[i] / farmerReviews.length) * 100;
        const bar = document.getElementById(`${getStarText(i)}StarBar`);
        bar.style.width = `${percentage}%`;
        bar.setAttribute('aria-valuenow', percentage);
    }
    
    // Render all reviews
    const fullReviewsList = document.getElementById('fullReviewsList');
    fullReviewsList.innerHTML = '';
    
    farmerReviews.forEach(review => {
        const reviewItem = document.createElement('div');
        reviewItem.className = 'review-item border-bottom py-3';
        
        // Generate stars HTML
        const starsHtml = generateStarsHtml(review.rating);
        
        // Format date
        const reviewDate = new Date(review.review_date);
        const formattedDate = reviewDate.toLocaleDateString('en-IN', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        });
        
        reviewItem.innerHTML = `
            <div class="d-flex justify-content-between align-items-center mb-2">
                <div class="reviewer-info">
                    <div>
                        <h6 class="mb-0">${review.reviewer_name}</h6>
                        <div class="text-warning">
                            ${starsHtml}
                        </div>
                    </div>
                </div>
                <small class="text-muted">${formattedDate}</small>
            </div>
            <p class="mb-0">${review.comment}</p>
        `;
        
        fullReviewsList.appendChild(reviewItem);
    });
};

// Helper: Generate HTML for star ratings
const generateStarsHtml = (rating) => {
    let starsHtml = '';
    
    for (let i = 1; i <= 5; i++) {
        if (i <= rating) {
            starsHtml += '<i class="fas fa-star"></i> ';
        } else if (i - 0.5 <= rating) {
            starsHtml += '<i class="fas fa-star-half-alt"></i> ';
        } else {
            starsHtml += '<i class="far fa-star"></i> ';
        }
    }
    
    return starsHtml;
};

// Helper: Get text representation of rating number
const getStarText = (num) => {
    const textMap = {
        1: 'one',
        2: 'two',
        3: 'three',
        4: 'four',
        5: 'five'
    };
    
    return textMap[num];
};

// Filter products by category
const filterProducts = (filter) => {
    currentProductFilter = filter;
    
    // Update active filter in UI
    document.querySelectorAll('.filter-option').forEach(option => {
        option.classList.remove('active');
        if (option.getAttribute('data-filter') === filter) {
            option.classList.add('active');
        }
    });
    
    // Update filter dropdown text
    document.getElementById('filterDropdown').innerHTML = `
        <i class="fas fa-filter me-1"></i>
        ${filter === 'all' ? 'All Products' : capitalizeFirst(filter)}
    `;
    
    // Re-render products
    renderFarmerProducts();
};

// Handle contact farmer form submission
const handleContactFarmer = () => {
    // Validate form
    const form = document.getElementById('contactForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    // Show spinner
    utils.showSpinner('messageSpinner');
    
    // Simulate sending message
    setTimeout(() => {
        // Hide spinner
        utils.hideSpinner('messageSpinner');
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('contactFarmerModal'));
        modal.hide();
        
        // Show success message
        alert('Your message has been sent to the farmer. They will get back to you soon.');
        
        // Reset form
        form.reset();
    }, 1500);
};

// Show error message
const showError = (message) => {
    document.getElementById('farmerProfileLoading').classList.add('d-none');
    document.getElementById('farmerProfileContent').classList.add('d-none');
    document.getElementById('farmerContentLoading').classList.add('d-none');
    document.getElementById('farmerContent').classList.add('d-none');
    
    document.getElementById('errorMessage').textContent = message;
    document.getElementById('errorDisplay').classList.remove('d-none');
};

// Helper: Capitalize first letter
const capitalizeFirst = (str) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
};

// Setup event listeners
const setupEventListeners = () => {
    // Filter options
    document.querySelectorAll('.filter-option').forEach(option => {
        option.addEventListener('click', (e) => {
            e.preventDefault();
            const filter = option.getAttribute('data-filter');
            filterProducts(filter);
        });
    });
    
    // Contact farmer button
    document.getElementById('contactFarmerBtn').addEventListener('click', () => {
        // Pre-populate form if user is logged in
        if (utils.isLoggedIn()) {
            const user = utils.getCurrentUser();
            document.getElementById('contactName').value = user.name || '';
            document.getElementById('contactEmail').value = user.email || '';
        }
        
        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('contactFarmerModal'));
        modal.show();
    });
    
    // Send message button
    document.getElementById('sendMessageBtn').addEventListener('click', handleContactFarmer);
    
    // View all reviews button
    document.getElementById('allReviewsBtn').addEventListener('click', (e) => {
        e.preventDefault();
        const modal = new bootstrap.Modal(document.getElementById('allReviewsModal'));
        modal.show();
    });
    
    // Retry button
    document.getElementById('retryButton').addEventListener('click', loadFarmerProfile);
};
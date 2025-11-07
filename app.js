// app.js - Main application JavaScript file

// API Base URL - update this with your server URL
const API_BASE_URL = 'http://localhost:5000/api';

// Utility functions
const utils = {
    // Format currency for display
    formatCurrency: (amount) => {
        return '₹' + parseFloat(amount).toFixed(2);
    },
    
    // Format date for display
    formatDate: (dateString) => {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('en-IN', options);
    },
    
    // Show loading spinner
    showSpinner: (elementId) => {
        document.getElementById('spinner')?.classList.remove('d-none');
;

    },
    
    // Hide loading spinner
    hideSpinner: (elementId) => {
        document.getElementById(elementId).classList.add('d-none');
    },
    
    // Show alert message
    showAlert: (type, message) => {
        const alertElement = document.getElementById(`${type}Alert`);
        if (alertElement) {
            alertElement.textContent = message;
            alertElement.classList.remove('d-none');
            
            // Auto hide after 5 seconds
            setTimeout(() => {
                alertElement.classList.add('d-none');
            }, 5000);
        }
    },
    
    // Hide alert message
    hideAlert: (type) => {
        const alertElement = document.getElementById(`${type}Alert`);
        if (alertElement) {
            alertElement.classList.add('d-none');
        }
    },
    
    // Get URL parameters
    getUrlParam: (param) => {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get(param);
    },
    
    // Check if user is logged in
    isLoggedIn: () => {
        return localStorage.getItem('user') !== null;
    },
    
    // Get current user
    getCurrentUser: () => {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    },
    
    // Check if user is a farmer
    isFarmer: () => {
        const user = utils.getCurrentUser();
        return user && user.user_type === 'farmer';
    },
    
    // Check if user is a buyer
    isBuyer: () => {
        const user = utils.getCurrentUser();
        return user && user.user_type === 'buyer';
    },
    
    // Check if user is an admin
    isAdmin: () => {
        const user = utils.getCurrentUser();
        return user && user.user_type === 'admin';
    }
};

// API Service
const api = {
    // Generic fetch with authentication
    fetch: async (endpoint, options = {}) => {
        const url = `${API_BASE_URL}${endpoint}`;
        
        // Set default headers
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };
        
        // Add authentication token if available
        const user = utils.getCurrentUser();
        if (user && user.token) {
            headers['Authorization'] = `Bearer ${user.token}`;
        }
        
        try {
            const response = await fetch(url, {
                ...options,
                headers
            });
            
            // Handle 401 Unauthorized (token expired)
            if (response.status === 401) {
                localStorage.removeItem('user');
                window.location.href = '/login.html?session=expired';
                return null;
            }
            
            // Parse JSON response
            const data = await response.json();
            
            // If response is not ok, throw error
            if (!response.ok) {
                throw new Error(data.message || 'Something went wrong');
            }
            
            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },
    
    // API endpoints for categories
    categories: {
        getAll: () => api.fetch('/products/categories')
    },
    
    // API endpoints for products
    products: {
        getAll: (params = {}) => {
            const queryParams = new URLSearchParams(params).toString();
            return api.fetch(`/products${queryParams ? '?' + queryParams : ''}`);
        },
        getById: (id) => api.fetch(`/products/${id}`),
        getByCategoryId: (categoryId) => api.fetch(`/products/category/${categoryId}`),
        create: (productData) => api.fetch('/products', {
            method: 'POST',
            body: JSON.stringify(productData)
        }),
        update: (id, productData) => api.fetch(`/products/${id}`, {
            method: 'PUT',
            body: JSON.stringify(productData)
        }),
        delete: (id) => api.fetch(`/products/${id}`, {
            method: 'DELETE'
        })
    },
    
    // API endpoints for inventory
    inventory: {
        getAll: (params = {}) => {
            const queryParams = new URLSearchParams(params).toString();
            return api.fetch(`/inventory${queryParams ? '?' + queryParams : ''}`);
        },
        getById: (id) => api.fetch(`/inventory/${id}`),
        getByFarmerId: (farmerId) => api.fetch(`/inventory/farmer/${farmerId}`),
        getByProductId: (productId) => api.fetch(`/inventory/product/${productId}`),
        create: (inventoryData) => api.fetch('/inventory', {
            method: 'POST',
            body: JSON.stringify(inventoryData)
        }),
        update: (id, inventoryData) => api.fetch(`/inventory/${id}`, {
            method: 'PUT',
            body: JSON.stringify(inventoryData)
        }),
        delete: (id) => api.fetch(`/inventory/${id}`, {
            method: 'DELETE'
        }),
        search: (params = {}) => {
            const queryParams = new URLSearchParams(params).toString();
            return api.fetch(`/inventory/search/products${queryParams ? '?' + queryParams : ''}`);
        }
    },
    
    // API endpoints for orders
    orders: {
        getByBuyerId: (buyerId) => api.fetch(`/orders/buyer/${buyerId}`),
        getByFarmerId: (farmerId) => api.fetch(`/orders/farmer/${farmerId}`),
        getById: (id) => api.fetch(`/orders/${id}`),
        create: (orderData) => api.fetch('/orders', {
            method: 'POST',
            body: JSON.stringify(orderData)
        }),
        updateStatus: (id, status) => api.fetch(`/orders/${id}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status })
        }),
        updatePayment: (id, paymentData) => api.fetch(`/orders/${id}/payment`, {
            method: 'PATCH',
            body: JSON.stringify(paymentData)
        }),
        cancel: (id, reason) => api.fetch(`/orders/${id}/cancel`, {
            method: 'POST',
            body: JSON.stringify({ reason })
        }),
        addReview: (orderId, reviewData) => api.fetch(`/orders/${orderId}/review`, {
            method: 'POST',
            body: JSON.stringify(reviewData)
        })
    },
    
    // API endpoints for users and authentication
    auth: {
        login: (email, password) => api.fetch('/users/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        }),
        register: (userData) => api.fetch('/users/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        }),
        getUserProfile: (userId) => api.fetch(`/users/${userId}`),
        updateProfile: (userId, userData) => api.fetch(`/users/${userId}`, {
            method: 'PUT',
            body: JSON.stringify(userData)
        })
    }
};

// Auth management
const auth = {
    // Initialize authentication state
    init: () => {
        const user = utils.getCurrentUser();
        
        // Update UI based on authentication state
        if (user) {
            // Hide auth buttons, show user menu
            document.querySelector('.auth-buttons')?.classList.add('d-none');
            const userMenu = document.querySelector('.user-menu');
            if (userMenu) {
                userMenu.classList.remove('d-none');
                userMenu.querySelector('.username').textContent = user.username;
            }
            
            // Show/hide farmer-specific elements
            const farmerElements = document.querySelectorAll('.farmer-only');
            farmerElements.forEach(element => {
                if (utils.isFarmer()) {
                    element.classList.remove('d-none');
                } else {
                    element.classList.add('d-none');
                }
            });
            
            // Show/hide buyer-specific elements
            const buyerElements = document.querySelectorAll('.buyer-only');
            buyerElements.forEach(element => {
                if (utils.isBuyer()) {
                    element.classList.remove('d-none');
                } else {
                    element.classList.add('d-none');
                }
            });
            
            // Show/hide admin-specific elements
            const adminElements = document.querySelectorAll('.admin-only');
            adminElements.forEach(element => {
                if (utils.isAdmin()) {
                    element.classList.remove('d-none');
                } else {
                    element.classList.add('d-none');
                }
            });
        } else {
            // Show auth buttons, hide user menu
            document.querySelector('.auth-buttons')?.classList.remove('d-none');
            document.querySelector('.user-menu')?.classList.add('d-none');
            
            // Hide all role-specific elements
            document.querySelectorAll('.farmer-only, .buyer-only, .admin-only').forEach(element => {
                element.classList.add('d-none');
            });
        }
    },
    
    // Handle logout
    logout: () => {
        localStorage.removeItem('user');
        localStorage.removeItem('cart');
        window.location.href = '/index.html';
    }
};

// Cart management
const cart = {
    // Initialize cart
    init: () => {
        const cartData = localStorage.getItem('cart');
        return cartData ? JSON.parse(cartData) : { items: [], total: 0 };
    },
    
    // Save cart to localStorage
    save: (cartData) => {
        localStorage.setItem('cart', JSON.stringify(cartData));
    },
    
    // Get cart
    get: () => {
        return cart.init();
    },
    
    // Add item to cart
    add: (item) => {
        const cartData = cart.get();
        
        // Check if item already exists
        const existingItemIndex = cartData.items.findIndex(i => i.inventory_id === item.inventory_id);
        
        if (existingItemIndex !== -1) {
            // Update quantity if item exists
            cartData.items[existingItemIndex].quantity += item.quantity;
        } else {
            // Add new item
            cartData.items.push(item);
        }
        
        // Recalculate total
        cartData.total = cartData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        // Save cart
        cart.save(cartData);
        
        return cartData;
    },
    
    // Update item quantity
    update: (inventoryId, quantity) => {
        const cartData = cart.get();
        
        // Find item
        const itemIndex = cartData.items.findIndex(i => i.inventory_id === inventoryId);
        
        if (itemIndex !== -1) {
            if (quantity <= 0) {
                // Remove item if quantity is 0 or less
                cartData.items.splice(itemIndex, 1);
            } else {
                // Update quantity
                cartData.items[itemIndex].quantity = quantity;
            }
            
            // Recalculate total
            cartData.total = cartData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            
            // Save cart
            cart.save(cartData);
        }
        
        return cartData;
    },
    
    // Remove item from cart
    remove: (inventoryId) => {
        const cartData = cart.get();
        
        // Filter out the item
        cartData.items = cartData.items.filter(item => item.inventory_id !== inventoryId);
        
        // Recalculate total
        cartData.total = cartData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        // Save cart
        cart.save(cartData);
        
        return cartData;
    },
    
    // Clear cart
    clear: () => {
        const emptyCart = { items: [], total: 0 };
        cart.save(emptyCart);
        return emptyCart;
    },
    
    // Get cart count
    count: () => {
        const cartData = cart.get();
        return cartData.items.reduce((sum, item) => sum + item.quantity, 0);
    }
};

// Document ready function
document.addEventListener('DOMContentLoaded', () => {
    // Initialize authentication state
    auth.init();
    
    // Setup logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            auth.logout();
        });
    }
    
    // Update cart count in navbar if exists
    const cartCountElement = document.getElementById('cartCount');
    if (cartCountElement) {
        cartCountElement.textContent = cart.count();
    }
    
    // Setup password toggle buttons
    const togglePasswordBtns = document.querySelectorAll('[id^="togglePassword"]');
    togglePasswordBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const passwordField = btn.previousElementSibling;
            const type = passwordField.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordField.setAttribute('type', type);
            
            // Toggle icon
            const icon = btn.querySelector('i');
            icon.classList.toggle('fa-eye');
            icon.classList.toggle('fa-eye-slash');
        });
    });
});

// Export objects for use in other scripts
window.utils = utils;
window.api = api;
window.auth = auth;
window.cart = cart;
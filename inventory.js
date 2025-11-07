// inventory.js - Inventory management functionality

// Global variables
let inventoryItems = [];
let productList = [];
let farmerId = null;
let currentPage = 1;
let itemsPerPage = 10;
let totalItems = 0;

// Initialize page
document.addEventListener('DOMContentLoaded', async () => {
    // Check if user is logged in as a farmer
    if (!utils.isLoggedIn() || !utils.isFarmer()) {
        // Show farmers only notice and hide content
        document.querySelector('.farmers-only-notice').classList.remove('d-none');
        document.querySelector('.farmers-only-content').classList.add('d-none');
        return;
    }
    
    // Get current user and farmer ID
    const user = utils.getCurrentUser();
    farmerId = user.farmer_id; // Assuming the farmer_id is stored in the user object
    
    // Load inventory data
    await loadInventory();
    
    // Load product list for dropdown
    await loadProducts();
    
    // Load stats
    loadInventoryStats();
    
    // Setup event listeners
    setupEventListeners();
});

// Load inventory data
const loadInventory = async () => {
    try {
        // Show loading state
        document.getElementById('inventoryTableBody').innerHTML = `
            <tr>
                <td colspan="8" class="text-center py-4">
                    <div class="spinner-border text-success" role="status">
                        <span class="visually-hidden">Loading...</span>
                    </div>
                    <p class="mt-2 mb-0">Loading inventory...</p>
                </td>
            </tr>
        `;
        
        // Fetch inventory data for the farmer
        const data = await api.inventory.getByFarmerId(farmerId);
        
        // Store inventory data
        inventoryItems = data || [];
        totalItems = inventoryItems.length;
        
        // Render inventory table
        renderInventoryTable();
        
    } catch (error) {
        console.error('Error loading inventory:', error);
        document.getElementById('inventoryTableBody').innerHTML = `
            <tr>
                <td colspan="8" class="text-center py-4">
                    <div class="text-danger">
                        <i class="fas fa-exclamation-circle fa-2x mb-3"></i>
                        <p class="mb-1">Failed to load inventory data.</p>
                        <button class="btn btn-sm btn-outline-success mt-2" onclick="loadInventory()">
                            <i class="fas fa-sync-alt me-2"></i>Try Again
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }
};

// Render inventory table
const renderInventoryTable = () => {
    const tableBody = document.getElementById('inventoryTableBody');
    
    // Clear table body
    tableBody.innerHTML = '';
    
    // If no items
    if (inventoryItems.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center py-4">
                    <p class="mb-2">No inventory items found.</p>
                    <button class="btn btn-sm btn-success" data-bs-toggle="modal" data-bs-target="#addProductModal">
                        <i class="fas fa-plus me-2"></i>Add Your First Product
                    </button>
                </td>
            </tr>
        `;
        return;
    }
    
    // Calculate pagination
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
    const paginatedItems = inventoryItems.slice(startIndex, endIndex);
    
    // Generate table rows
    paginatedItems.forEach(item => {
        const product = item.Products || {};
        const category = product.ProductCategories || {};
        
        // Format date for display
        const availableUntil = new Date(item.available_until);
        const isExpired = availableUntil < new Date();
        
        // Determine status
        let statusClass = '';
        let statusText = '';
        
        if (isExpired) {
            statusClass = 'expired';
            statusText = 'Expired';
        } else if (item.is_active) {
            statusClass = 'active';
            statusText = 'Active';
        } else {
            statusClass = 'inactive';
            statusText = 'Inactive';
        }
        
        // Create table row
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <div class="d-flex align-items-center">
                    <img src="${product.image_url || 'https://via.placeholder.com/50'}" alt="${product.product_name}" class="rounded me-3" width="50" height="50" style="object-fit: cover;">
                    <div>
                        <h6 class="mb-1">${product.product_name || 'Unknown Product'}</h6>
                        <small class="text-muted">${product.measurement_unit || 'unit'}</small>
                    </div>
                </div>
            </td>
            <td>${category.category_name || 'Uncategorized'}</td>
            <td>${utils.formatCurrency(item.price_per_unit)}</td>
            <td>${item.quantity} ${product.measurement_unit || 'units'}</td>
            <td><span class="badge bg-${item.quality_grade === 'A' ? 'success' : item.quality_grade === 'B' ? 'info' : 'secondary'}">Grade ${item.quality_grade}</span></td>
            <td><span class="inventory-status ${statusClass}"></span> ${statusText}</td>
            <td>${utils.formatDate(item.available_until)}</td>
            <td>
                <div class="dropdown">
                    <button class="btn btn-sm btn-outline-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                        Actions
                    </button>
                    <ul class="dropdown-menu dropdown-menu-end">
                        <li><a class="dropdown-item edit-inventory" href="#" data-id="${item.inventory_id}"><i class="fas fa-edit me-2"></i>Edit</a></li>
                        <li><a class="dropdown-item view-inventory" href="product-detail.html?id=${item.inventory_id}"><i class="fas fa-eye me-2"></i>View</a></li>
                        <li><hr class="dropdown-divider"></li>
                        <li><a class="dropdown-item text-danger delete-inventory" href="#" data-id="${item.inventory_id}" data-name="${product.product_name}"><i class="fas fa-trash-alt me-2"></i>Delete</a></li>
                    </ul>
                </div>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
    
    // Render pagination
    renderPagination();
    
    // Setup action buttons
    setupActionButtons();
};

// Render pagination controls
const renderPagination = () => {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const paginationEl = document.getElementById('inventoryPagination');
    
    // Clear container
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
            renderInventoryTable();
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
            renderInventoryTable();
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
            renderInventoryTable();
        }
    });
    paginationEl.appendChild(nextBtn);
};

// Setup action buttons for inventory items
const setupActionButtons = () => {
    // Edit buttons
    document.querySelectorAll('.edit-inventory').forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            const inventoryId = button.getAttribute('data-id');
            openEditModal(inventoryId);
        });
    });
    
    // Delete buttons
    document.querySelectorAll('.delete-inventory').forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            const inventoryId = button.getAttribute('data-id');
            const productName = button.getAttribute('data-name');
            openDeleteModal(inventoryId, productName);
        });
    });
};

// Load products for dropdown
const loadProducts = async () => {
    try {
        // Fetch all products
        const products = await api.products.getAll();
        productList = products || [];
        
        // Populate product dropdown
        const productSelect = document.getElementById('productSelect');
        productSelect.innerHTML = '<option value="">Select product</option>';
        
        products.forEach(product => {
            const option = document.createElement('option');
            option.value = product.product_id;
            option.textContent = product.product_name;
            option.dataset.category = product.ProductCategories?.category_name || 'Uncategorized';
            option.dataset.unit = product.measurement_unit;
            productSelect.appendChild(option);
        });
        
    } catch (error) {
        console.error('Error loading products:', error);
    }
};

// Load inventory statistics
const loadInventoryStats = () => {
    // Total products
    document.getElementById('totalProducts').textContent = inventoryItems.length;
    
    // Active listings
    const activeListings = inventoryItems.filter(item => {
        const availableUntil = new Date(item.available_until);
        return item.is_active && availableUntil >= new Date();
    }).length;
    document.getElementById('activeListings').textContent = activeListings;
    
    // Get farmer data for rating
    const user = utils.getCurrentUser();
    if (user && user.rating) {
        document.getElementById('averageRating').textContent = user.rating.toFixed(1);
    }
    
    // Calculate total sales (this would normally come from an API)
    // For now, let's use a placeholder
    document.getElementById('totalSales').textContent = '₹15,250';
};

// Setup event listeners
const setupEventListeners = () => {
    // Product select change
    document.getElementById('productSelect').addEventListener('change', (e) => {
        const selectedOption = e.target.options[e.target.selectedIndex];
        const categoryName = selectedOption.dataset.category;
        const unit = selectedOption.dataset.unit;
        
        // Update category and unit labels
        document.getElementById('productCategory').value = categoryName;
        document.getElementById('unitLabel').textContent = `per ${unit}`;
        document.getElementById('quantityUnitLabel').textContent = unit;
    });
    
    // Save product button
    document.getElementById('saveProductBtn').addEventListener('click', handleAddProduct);
    
    // Update product button
    document.getElementById('updateProductBtn').addEventListener('click', handleUpdateProduct);
    
    // Confirm delete button
    document.getElementById('confirmDeleteBtn').addEventListener('click', handleDeleteProduct);
    
    // Initialize date fields with today's date
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('availableFrom').value = today;
    
    // Set available until to 30 days from now
    const thirtyDaysLater = new Date();
    thirtyDaysLater.setDate(thirtyDaysLater.getDate() + 30);
    document.getElementById('availableUntil').value = thirtyDaysLater.toISOString().split('T')[0];
    
    // Search inventory
    document.getElementById('searchInventory').addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        
        if (searchTerm.length === 0) {
            // Reset to original list
            renderInventoryTable();
            return;
        }
        
        // Filter inventory items
        const filteredItems = inventoryItems.filter(item => {
            const productName = item.Products?.product_name?.toLowerCase() || '';
            const categoryName = item.Products?.ProductCategories?.category_name?.toLowerCase() || '';
            
            return productName.includes(searchTerm) || categoryName.includes(searchTerm);
        });
        
        // Update displayed items
        const tableBody = document.getElementById('inventoryTableBody');
        tableBody.innerHTML = '';
        
        if (filteredItems.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="text-center py-4">
                        <p>No items match your search.</p>
                    </td>
                </tr>
            `;
            return;
        }
        
        // Display filtered items
        filteredItems.forEach(item => {
            // Similar to renderInventoryTable but for filtered items
            const product = item.Products || {};
            const category = product.ProductCategories || {};
            
            // Format date for display
            const availableUntil = new Date(item.available_until);
            const isExpired = availableUntil < new Date();
            
            // Determine status
            let statusClass = '';
            let statusText = '';
            
            if (isExpired) {
                statusClass = 'expired';
                statusText = 'Expired';
            } else if (item.is_active) {
                statusClass = 'active';
                statusText = 'Active';
            } else {
                statusClass = 'inactive';
                statusText = 'Inactive';
            }
            
            // Create table row
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>
                    <div class="d-flex align-items-center">
                        <img src="${product.image_url || 'https://via.placeholder.com/50'}" alt="${product.product_name}" class="rounded me-3" width="50" height="50" style="object-fit: cover;">
                        <div>
                            <h6 class="mb-1">${product.product_name || 'Unknown Product'}</h6>
                            <small class="text-muted">${product.measurement_unit || 'unit'}</small>
                        </div>
                    </div>
                </td>
                <td>${category.category_name || 'Uncategorized'}</td>
                <td>${utils.formatCurrency(item.price_per_unit)}</td>
                <td>${item.quantity} ${product.measurement_unit || 'units'}</td>
                <td><span class="badge bg-${item.quality_grade === 'A' ? 'success' : item.quality_grade === 'B' ? 'info' : 'secondary'}">Grade ${item.quality_grade}</span></td>
                <td><span class="inventory-status ${statusClass}"></span> ${statusText}</td>
                <td>${utils.formatDate(item.available_until)}</td>
                <td>
                    <div class="dropdown">
                        <button class="btn btn-sm btn-outline-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                            Actions
                        </button>
                        <ul class="dropdown-menu dropdown-menu-end">
                            <li><a class="dropdown-item edit-inventory" href="#" data-id="${item.inventory_id}"><i class="fas fa-edit me-2"></i>Edit</a></li>
                            <li><a class="dropdown-item view-inventory" href="product-detail.html?id=${item.inventory_id}"><i class="fas fa-eye me-2"></i>View</a></li>
                            <li><hr class="dropdown-divider"></li>
                            <li><a class="dropdown-item text-danger delete-inventory" href="#" data-id="${item.inventory_id}" data-name="${product.product_name}"><i class="fas fa-trash-alt me-2"></i>Delete</a></li>
                        </ul>
                    </div>
                </td>
            `;
            
            tableBody.appendChild(row);
        });
        
        // Re-setup action buttons
        setupActionButtons();
    });
};

// Handle adding a new product
const handleAddProduct = async () => {
    try {
        // Show spinner
        utils.showSpinner('saveProductSpinner');
        
        // Get form values
        const productId = document.getElementById('productSelect').value;
        const price = parseFloat(document.getElementById('productPrice').value);
        const quantity = parseFloat(document.getElementById('productQuantity').value);
        const qualityGrade = document.getElementById('qualityGrade').value;
        const harvestDate = document.getElementById('harvestDate').value;
        const availableFrom = document.getElementById('availableFrom').value;
        const availableUntil = document.getElementById('availableUntil').value;
        
        // Validate form
        if (!productId || isNaN(price) || isNaN(quantity) || !qualityGrade || !availableFrom || !availableUntil) {
            alert('Please fill in all required fields');
            utils.hideSpinner('saveProductSpinner');
            return;
        }
        
        // Prepare inventory data
        const inventoryData = {
            farmer_id: farmerId,
            product_id: productId,
            quantity,
            price_per_unit: price,
            quality_grade: qualityGrade,
            harvest_date: harvestDate || null,
            available_from: availableFrom,
            available_until: availableUntil,
            is_active: true
        };
        
        // Add inventory item
        const result = await api.inventory.create(inventoryData);
        
        // Reload inventory
        await loadInventory();
        
        // Reset form and close modal
        document.getElementById('addProductForm').reset();
        const modal = bootstrap.Modal.getInstance(document.getElementById('addProductModal'));
        modal.hide();
        
        // Show success alert (could be improved with a toast notification)
        alert('Product added successfully!');
        
    } catch (error) {
        console.error('Error adding product:', error);
        alert('Failed to add product: ' + (error.message || 'Unknown error'));
    } finally {
        // Hide spinner
        utils.hideSpinner('saveProductSpinner');
    }
};

// Open edit modal with inventory data
const openEditModal = (inventoryId) => {
    // Find inventory item
    const item = inventoryItems.find(item => item.inventory_id.toString() === inventoryId.toString());
    
    if (!item) {
        alert('Inventory item not found');
        return;
    }
    
    // Set form values
    document.getElementById('editInventoryId').value = item.inventory_id;
    document.getElementById('editProductName').value = item.Products?.product_name || '';
    document.getElementById('editProductCategory').value = item.Products?.ProductCategories?.category_name || '';
    document.getElementById('editProductPrice').value = item.price_per_unit;
    document.getElementById('editProductQuantity').value = item.quantity;
    document.getElementById('editQualityGrade').value = item.quality_grade;
    
    // Set unit labels
    const unit = item.Products?.measurement_unit || 'unit';
    document.getElementById('editUnitLabel').textContent = `per ${unit}`;
    document.getElementById('editQuantityUnitLabel').textContent = unit;
    
    // Set dates
    if (item.harvest_date) {
        document.getElementById('editHarvestDate').value = item.harvest_date.split('T')[0];
    }
    document.getElementById('editAvailableFrom').value = item.available_from.split('T')[0];
    document.getElementById('editAvailableUntil').value = item.available_until.split('T')[0];
    
    // Set active status
    document.getElementById('editIsActive').checked = item.is_active;
    
    // Open modal
    const modal = new bootstrap.Modal(document.getElementById('editProductModal'));
    modal.show();
};

// Handle updating a product
const handleUpdateProduct = async () => {
    try {
        // Show spinner
        utils.showSpinner('updateProductSpinner');
        
        // Get form values
        const inventoryId = document.getElementById('editInventoryId').value;
        const price = parseFloat(document.getElementById('editProductPrice').value);
        const quantity = parseFloat(document.getElementById('editProductQuantity').value);
        const qualityGrade = document.getElementById('editQualityGrade').value;
        const harvestDate = document.getElementById('editHarvestDate').value;
        const availableFrom = document.getElementById('editAvailableFrom').value;
        const availableUntil = document.getElementById('editAvailableUntil').value;
        const isActive = document.getElementById('editIsActive').checked;
        
        // Validate form
        if (isNaN(price) || isNaN(quantity) || !qualityGrade || !availableFrom || !availableUntil) {
            alert('Please fill in all required fields');
            utils.hideSpinner('updateProductSpinner');
            return;
        }
        
        // Prepare inventory data
        const inventoryData = {
            price_per_unit: price,
            quantity,
            quality_grade: qualityGrade,
            harvest_date: harvestDate || null,
            available_from: availableFrom,
            available_until: availableUntil,
            is_active: isActive,
            updated_at: new Date()
        };
        
        // Update inventory item
        await api.inventory.update(inventoryId, inventoryData);
        
        // Reload inventory
        await loadInventory();
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('editProductModal'));
        modal.hide();
        
        // Show success alert
        alert('Product updated successfully!');
        
    } catch (error) {
        console.error('Error updating product:', error);
        alert('Failed to update product: ' + (error.message || 'Unknown error'));
    } finally {
        // Hide spinner
        utils.hideSpinner('updateProductSpinner');
    }
};

// Open delete confirmation modal
const openDeleteModal = (inventoryId, productName) => {
    // Set values in modal
    document.getElementById('deleteInventoryId').value = inventoryId;
    document.getElementById('deleteProductName').textContent = productName;
    
    // Open modal
    const modal = new bootstrap.Modal(document.getElementById('deleteConfirmModal'));
    modal.show();
};

// Handle deleting a product
const handleDeleteProduct = async () => {
    try {
        // Show spinner
        utils.showSpinner('deleteProductSpinner');
        
        // Get inventory ID
        const inventoryId = document.getElementById('deleteInventoryId').value;
        
        // Delete inventory item
        await api.inventory.delete(inventoryId);
        
        // Reload inventory
        await loadInventory();
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('deleteConfirmModal'));
        modal.hide();
        
        // Show success alert
        alert('Product deleted successfully!');
        
    } catch (error) {
        console.error('Error deleting product:', error);
        alert('Failed to delete product: ' + (error.message || 'Unknown error'));
    } finally {
        // Hide spinner
        utils.hideSpinner('deleteProductSpinner');
    }
};
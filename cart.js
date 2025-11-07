// cart.js - Shopping cart functionality

// Global variables
let cartData = null;
let currentCheckoutStep = 1;
let orderData = {};
let MIN_FREE_DELIVERY_AMOUNT = 500;
let DELIVERY_FEE = 40;

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
    // Check if user is logged in
    if (!utils.isLoggedIn()) {
        document.querySelector('.auth-check-alert').classList.remove('d-none');
        document.querySelector('.buyer-required-content').classList.add('d-none');
        return;
    }
    
    // Check if user is a buyer
    if (!utils.isBuyer()) {
        document.querySelector('.buyer-check-alert').classList.remove('d-none');
        document.querySelector('.buyer-required-content').classList.add('d-none');
        return;
    }
    
    // Load cart data
    loadCart();
    
    // Setup event listeners
    setupEventListeners();
    
    // Set minimum delivery date to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    document.getElementById('deliveryDate').min = tomorrow.toISOString().split('T')[0];
    
    // Check if coming from product page with checkout=true parameter
    if (utils.getUrlParam('checkout') === 'true') {
        // Trigger checkout
        openCheckoutModal();
    }
});

// Load cart data
const loadCart = () => {
    // Get cart from localStorage
    cartData = cart.get();
    
    // Update cart count
    document.getElementById('cartCount').textContent = cart.count();
    
    // Check if cart is empty
    if (cartData.items.length === 0) {
        // Show empty cart message
        document.getElementById('emptyCartState').classList.remove('d-none');
        document.getElementById('cartWithItems').classList.add('d-none');
        return;
    }
    
    // Show cart with items
    document.getElementById('emptyCartState').classList.add('d-none');
    document.getElementById('cartWithItems').classList.remove('d-none');
    
    // Render cart items
    renderCartItems();
    
    // Update summary
    updateCartSummary();
};

// Render cart items
const renderCartItems = () => {
    const cartItemsContainer = document.getElementById('cartItems');
    cartItemsContainer.innerHTML = '';
    
    // Update item count
    document.getElementById('itemCount').textContent = cartData.items.length;
    
    // Render each item
    cartData.items.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <div class="d-flex align-items-center">
                    <img src="${item.image_url || 'https://via.placeholder.com/50'}" alt="${item.product_name}" class="rounded me-3" width="50" height="50" style="object-fit: cover;">
                    <div>
                        <h6 class="mb-0">${item.product_name}</h6>
                        <small class="text-muted">From: ${item.farm_name}</small>
                    </div>
                </div>
            </td>
            <td>${utils.formatCurrency(item.price)}/${item.unit}</td>
            <td>
                <div class="input-group input-group-sm" style="width: 120px;">
                    <button class="btn btn-outline-secondary decrease-quantity" type="button" data-id="${item.inventory_id}">-</button>
                    <input type="number" class="form-control text-center item-quantity" value="${item.quantity}" min="1" data-id="${item.inventory_id}">
                    <button class="btn btn-outline-secondary increase-quantity" type="button" data-id="${item.inventory_id}">+</button>
                </div>
            </td>
            <td>${utils.formatCurrency(item.price * item.quantity)}</td>
            <td>
                <button class="btn btn-sm btn-outline-danger remove-item" data-id="${item.inventory_id}">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </td>
        `;
        
        cartItemsContainer.appendChild(row);
    });
    
    // Add event listeners for quantity changes
    setupQuantityControls();
};

// Setup quantity control buttons
const setupQuantityControls = () => {
    // Decrease quantity buttons
    document.querySelectorAll('.decrease-quantity').forEach(button => {
        button.addEventListener('click', () => {
            const inventoryId = button.getAttribute('data-id');
            const quantityInput = button.nextElementSibling;
            let currentQuantity = parseInt(quantityInput.value);
            
            if (currentQuantity > 1) {
                currentQuantity--;
                quantityInput.value = currentQuantity;
                updateItemQuantity(inventoryId, currentQuantity);
            }
        });
    });
    
    // Increase quantity buttons
    document.querySelectorAll('.increase-quantity').forEach(button => {
        button.addEventListener('click', () => {
            const inventoryId = button.getAttribute('data-id');
            const quantityInput = button.previousElementSibling;
            let currentQuantity = parseInt(quantityInput.value);
            
            currentQuantity++;
            quantityInput.value = currentQuantity;
            updateItemQuantity(inventoryId, currentQuantity);
        });
    });
    
    // Quantity input changes
    document.querySelectorAll('.item-quantity').forEach(input => {
        input.addEventListener('change', () => {
            const inventoryId = input.getAttribute('data-id');
            let quantity = parseInt(input.value);
            
            // Validate quantity
            if (isNaN(quantity) || quantity < 1) {
                quantity = 1;
                input.value = 1;
            }
            
            updateItemQuantity(inventoryId, quantity);
        });
    });
    
    // Remove item buttons
    document.querySelectorAll('.remove-item').forEach(button => {
        button.addEventListener('click', () => {
            const inventoryId = button.getAttribute('data-id');
            removeCartItem(inventoryId);
        });
    });
};

// Update item quantity
const updateItemQuantity = (inventoryId, quantity) => {
    // Update cart data
    cartData = cart.update(inventoryId, quantity);
    
    // Update summary
    updateCartSummary();
    
    // Update cart count
    document.getElementById('cartCount').textContent = cart.count();
};

// Remove item from cart
const removeCartItem = (inventoryId) => {
    // Update cart data
    cartData = cart.remove(inventoryId);
    
    // Check if cart is now empty
    if (cartData.items.length === 0) {
        // Show empty cart message
        document.getElementById('emptyCartState').classList.remove('d-none');
        document.getElementById('cartWithItems').classList.add('d-none');
        return;
    }
    
    // Re-render cart
    renderCartItems();
    
    // Update summary
    updateCartSummary();
    
    // Update cart count
    document.getElementById('cartCount').textContent = cart.count();
};

// Clear cart
const clearCart = () => {
    // Clear cart data
    cartData = cart.clear();
    
    // Show empty cart message
    document.getElementById('emptyCartState').classList.remove('d-none');
    document.getElementById('cartWithItems').classList.add('d-none');
    
    // Update cart count
    document.getElementById('cartCount').textContent = '0';
    
    // Close modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('clearCartModal'));
    modal.hide();
};

// Update cart summary
const updateCartSummary = () => {
    const subtotal = calculateSubtotal();
    const deliveryFee = subtotal >= MIN_FREE_DELIVERY_AMOUNT ? 0 : DELIVERY_FEE;
    const total = subtotal + deliveryFee;
    
    // Update summary in main page
    document.getElementById('cartSubtotal').textContent = utils.formatCurrency(subtotal);
    document.getElementById('deliveryFee').textContent = deliveryFee > 0 ? utils.formatCurrency(deliveryFee) : 'Free';
    document.getElementById('cartTotal').textContent = utils.formatCurrency(total);
    
    // Also update in confirmation step if visible
    document.getElementById('confirmSubtotal').textContent = utils.formatCurrency(subtotal);
    document.getElementById('confirmDeliveryFee').textContent = deliveryFee > 0 ? utils.formatCurrency(deliveryFee) : 'Free';
    document.getElementById('confirmTotal').textContent = utils.formatCurrency(total);
};

// Calculate subtotal
const calculateSubtotal = () => {
    let subtotal = 0;
    cartData.items.forEach(item => {
        subtotal += item.price * item.quantity;
    });
    return subtotal;
};

// Open checkout modal
const openCheckoutModal = () => {
    // Reset checkout state
    currentCheckoutStep = 1;
    
    // Reset form fields
    document.getElementById('deliveryForm').reset();
    document.getElementById('paymentForm').reset();
    document.getElementById('termsCheck').checked = false;
    
    // Show step 1
    showCheckoutStep(1);
    
    // Pre-populate user details if available
    const user = utils.getCurrentUser();
    if (user) {
        if (user.name) document.getElementById('fullName').value = user.name;
        if (user.phone) document.getElementById('phoneNumber').value = user.phone;
        
        // If we have the buyer's address
        if (user.address) document.getElementById('deliveryAddress').value = user.address;
        if (user.city) document.getElementById('city').value = user.city;
        if (user.state) document.getElementById('state').value = user.state;
        if (user.pincode) document.getElementById('pincode').value = user.pincode;
    }
    
    // Set minimum delivery date to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    document.getElementById('deliveryDate').value = tomorrow.toISOString().split('T')[0];
    
    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('checkoutModal'));
    modal.show();
};

// Show checkout step
const showCheckoutStep = (step) => {
    // Update current step
    currentCheckoutStep = step;
    
    // Hide all steps
    document.querySelectorAll('.checkout-step').forEach(stepEl => {
        stepEl.classList.add('d-none');
        stepEl.classList.remove('active');
    });
    
    // Show current step
    const currentStepEl = document.getElementById(
        step === 1 ? 'deliveryStep' : step === 2 ? 'paymentStep' : 'confirmationStep'
    );
    currentStepEl.classList.remove('d-none');
    currentStepEl.classList.add('active');
    
    // Update step indicators
    document.querySelectorAll('.step').forEach((indicator, index) => {
        if (index + 1 === step) {
            indicator.classList.add('active');
            indicator.classList.remove('completed');
        } else if (index + 1 < step) {
            indicator.classList.add('completed');
            indicator.classList.remove('active');
        } else {
            indicator.classList.remove('active', 'completed');
        }
    });
    
    // Update buttons
    const prevBtn = document.getElementById('prevStepBtn');
    const nextBtn = document.getElementById('nextStepBtn');
    const placeOrderBtn = document.getElementById('placeOrderBtn');
    
    prevBtn.disabled = step === 1;
    
    if (step === 3) {
        nextBtn.classList.add('d-none');
        placeOrderBtn.classList.remove('d-none');
    } else {
        nextBtn.classList.remove('d-none');
        placeOrderBtn.classList.add('d-none');
    }
    
    // If showing confirmation step, update confirmation details
    if (step === 3) {
        updateConfirmationStep();
    }
};

// Go to next checkout step
const nextCheckoutStep = () => {
    // Validate current step
    if (!validateCurrentStep()) {
        return;
    }
    
    // Save current step data
    saveStepData(currentCheckoutStep);
    
    // Go to next step
    showCheckoutStep(currentCheckoutStep + 1);
};

// Go to previous checkout step
const prevCheckoutStep = () => {
    // Go to previous step
    showCheckoutStep(currentCheckoutStep - 1);
};

// Validate current checkout step
const validateCurrentStep = () => {
    if (currentCheckoutStep === 1) {
        // Validate delivery form
        const form = document.getElementById('deliveryForm');
        return form.checkValidity() && form.reportValidity();
    } else if (currentCheckoutStep === 2) {
        // Validate payment form
        const form = document.getElementById('paymentForm');
        const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
        
        // If online payment, validate card details
        if (paymentMethod === 'online') {
            // Basic validation of card fields
            const cardNumber = document.getElementById('cardNumber').value;
            const cardExpiry = document.getElementById('cardExpiry').value;
            const cardCvv = document.getElementById('cardCvv').value;
            const cardName = document.getElementById('cardName').value;
            
            if (!cardNumber || !cardExpiry || !cardCvv || !cardName) {
                alert('Please fill in all card details');
                return false;
            }
            
            // Basic format validation
            if (!/^\d{16}$/.test(cardNumber.replace(/\s/g, ''))) {
                alert('Please enter a valid 16-digit card number');
                return false;
            }
            
            if (!/^\d{3,4}$/.test(cardCvv)) {
                alert('Please enter a valid CVV code');
                return false;
            }
        }
        
        return true;
    } else if (currentCheckoutStep === 3) {
        // Validate terms checkbox
        const termsCheck = document.getElementById('termsCheck');
        if (!termsCheck.checked) {
            alert('Please agree to the Terms & Conditions to proceed');
            return false;
        }
        
        return true;
    }
    
    return true;
};

// Save step data
const saveStepData = (step) => {
    if (step === 1) {
        // Save delivery information
        orderData.fullName = document.getElementById('fullName').value;
        orderData.phoneNumber = document.getElementById('phoneNumber').value;
        orderData.deliveryAddress = document.getElementById('deliveryAddress').value;
        orderData.city = document.getElementById('city').value;
        orderData.state = document.getElementById('state').value;
        orderData.pincode = document.getElementById('pincode').value;
        orderData.deliveryDate = document.getElementById('deliveryDate').value;
        orderData.deliverySlot = document.getElementById('deliverySlot').value;
        orderData.specialInstructions = document.getElementById('specialInstructions').value;
    } else if (step === 2) {
        // Save payment information
        orderData.paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
        
        if (orderData.paymentMethod === 'online') {
            orderData.cardNumber = document.getElementById('cardNumber').value;
            orderData.cardExpiry = document.getElementById('cardExpiry').value;
            orderData.cardCvv = document.getElementById('cardCvv').value;
            orderData.cardName = document.getElementById('cardName').value;
        }
    }
};

// Update confirmation step with order details
const updateConfirmationStep = () => {
    // Update delivery information
    document.getElementById('confirmName').textContent = `Name: ${orderData.fullName}`;
    document.getElementById('confirmPhone').textContent = `Phone: ${orderData.phoneNumber}`;
    document.getElementById('confirmAddress').textContent = `Address: ${orderData.deliveryAddress}, ${orderData.city}, ${orderData.state}, ${orderData.pincode}`;
    document.getElementById('confirmDeliveryDate').textContent = `Delivery Date: ${utils.formatDate(orderData.deliveryDate)}`;
    document.getElementById('confirmDeliverySlot').textContent = `Slot: ${orderData.deliverySlot}`;
    
    // Update payment information
    document.getElementById('confirmPaymentMethod').textContent = `Method: ${orderData.paymentMethod === 'online' ? 'Online Payment' : 'Cash on Delivery'}`;
    
    if (orderData.paymentMethod === 'online') {
        // Mask card number, showing only last 4 digits
        const lastFour = orderData.cardNumber.slice(-4);
        document.getElementById('confirmCardDetails').textContent = `Card: **** **** **** ${lastFour}`;
    } else {
        document.getElementById('confirmCardDetails').textContent = 'Payment will be collected on delivery';
    }
    
    // Update order items
    const itemsContainer = document.getElementById('confirmationItems');
    itemsContainer.innerHTML = '';
    
    cartData.items.forEach(item => {
        const itemRow = document.createElement('div');
        itemRow.className = 'mb-2';
        itemRow.innerHTML = `
            <div class="d-flex justify-content-between align-items-center">
                <div>
                    <span>${item.product_name}</span>
                    <small class="text-muted d-block">Qty: ${item.quantity} ${item.unit} × ${utils.formatCurrency(item.price)}</small>
                </div>
                <span>${utils.formatCurrency(item.price * item.quantity)}</span>
            </div>
        `;
        
        itemsContainer.appendChild(itemRow);
    });
};

// Place order
const placeOrder = async () => {
    try {
        // Show spinner
        utils.showSpinner('orderSpinner');
        
        // Get current user
        const user = utils.getCurrentUser();
        
        // Prepare order data
        const subtotal = calculateSubtotal();
        const deliveryFee = subtotal >= MIN_FREE_DELIVERY_AMOUNT ? 0 : DELIVERY_FEE;
        const total = subtotal + deliveryFee;
        
        // Format complete address
        const completeAddress = `${orderData.deliveryAddress}, ${orderData.city}, ${orderData.state}, ${orderData.pincode}`;
        
        // Create order data object
        const orderRequest = {
            buyer_id: user.buyer_id,
            user_id: user.user_id,
            delivery_address: completeAddress,
            delivery_date: orderData.deliveryDate,
            delivery_slot: orderData.deliverySlot,
            total_amount: total,
            special_instructions: orderData.specialInstructions,
            payment_method: orderData.paymentMethod === 'online' ? 'credit_card' : 'cash_on_delivery',
            items: cartData.items.map(item => ({
                inventory_id: item.inventory_id,
                quantity: item.quantity
            }))
        };
        
        // Call API to create order
        const result = await api.orders.create(orderRequest);
        
        // Order created successfully, clear cart
        cart.clear();
        
        // Hide checkout modal
        const checkoutModal = bootstrap.Modal.getInstance(document.getElementById('checkoutModal'));
        checkoutModal.hide();
        
        // Show success modal
        document.getElementById('successOrderId').textContent = `#${result.order_id}`;
        const successModal = new bootstrap.Modal(document.getElementById('orderSuccessModal'));
        successModal.show();
        
    } catch (error) {
        console.error('Error placing order:', error);
        alert('Failed to place order: ' + (error.message || 'Unknown error'));
    } finally {
        // Hide spinner
        utils.hideSpinner('orderSpinner');
    }
};

// Setup event listeners
const setupEventListeners = () => {
    // Clear cart button
    document.getElementById('clearCartBtn').addEventListener('click', () => {
        // Show confirmation modal
        const modal = new bootstrap.Modal(document.getElementById('clearCartModal'));
        modal.show();
    });
    
    // Confirm clear cart button
    document.getElementById('confirmClearCartBtn').addEventListener('click', clearCart);
    
    // Proceed to checkout button
    document.getElementById('proceedToCheckoutBtn').addEventListener('click', openCheckoutModal);
    
    // Previous step button
    document.getElementById('prevStepBtn').addEventListener('click', prevCheckoutStep);
    
    // Next step button
    document.getElementById('nextStepBtn').addEventListener('click', nextCheckoutStep);
    
    // Place order button
    document.getElementById('placeOrderBtn').addEventListener('click', placeOrder);
    
    // Payment method change
    document.querySelectorAll('input[name="paymentMethod"]').forEach(radio => {
        radio.addEventListener('change', () => {
            const cardDetails = document.getElementById('cardDetails');
            if (radio.value === 'online') {
                cardDetails.classList.remove('d-none');
            } else {
                cardDetails.classList.add('d-none');
            }
        });
    });
    
    // Format card number input
    const cardNumberInput = document.getElementById('cardNumber');
    if (cardNumberInput) {
        cardNumberInput.addEventListener('input', (e) => {
            // Remove all non-digit characters
            let value = e.target.value.replace(/\D/g, '');
            
            // Limit to 16 digits
            if (value.length > 16) {
                value = value.slice(0, 16);
            }
            
            // Add spaces every 4 digits
            const formattedValue = value.replace(/(\d{4})(?=\d)/g, '$1 ');
            
            // Update input value
            e.target.value = formattedValue;
        });
    }
    
    // Format card expiry input
    const cardExpiryInput = document.getElementById('cardExpiry');
    if (cardExpiryInput) {
        cardExpiryInput.addEventListener('input', (e) => {
            // Remove all non-digit characters
            let value = e.target.value.replace(/\D/g, '');
            
            // Limit to 4 digits
            if (value.length > 4) {
                value = value.slice(0, 4);
            }
            
            // Add slash after month
            if (value.length > 2) {
                value = value.slice(0, 2) + '/' + value.slice(2);
            }
            
            // Update input value
            e.target.value = value;
        });
    }
    
    // Limit CVV input to 3-4 digits
    const cardCvvInput = document.getElementById('cardCvv');
    if (cardCvvInput) {
        cardCvvInput.addEventListener('input', (e) => {
            // Remove all non-digit characters
            let value = e.target.value.replace(/\D/g, '');
            
            // Limit to 4 digits
            if (value.length > 4) {
                value = value.slice(0, 4);
            }
            
            // Update input value
            e.target.value = value;
        });
    }
};
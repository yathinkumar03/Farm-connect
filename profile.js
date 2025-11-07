// profile.js - User profile functionality

// Global variables
let currentTab = 'profileTab';
let userData = null;
let farmerData = null;
let buyerData = null;

// Initialize page
document.addEventListener('DOMContentLoaded', async () => {
    // Check if user is logged in
    if (!utils.isLoggedIn()) {
        document.querySelector('.auth-check-alert').classList.remove('d-none');
        document.querySelector('.auth-required-content').classList.add('d-none');
        return;
    }
    
    // Show appropriate role-specific sections
    if (utils.isFarmer()) {
        document.querySelectorAll('.farmer-only').forEach(el => el.classList.remove('d-none'));
    } else if (utils.isBuyer()) {
        document.querySelectorAll('.buyer-only').forEach(el => el.classList.remove('d-none'));
    }
    
    // Load user data
    await loadUserData();
    
    // Setup event listeners
    setupEventListeners();
    
    // Update cart count if user is logged in as buyer
    if (utils.isLoggedIn() && utils.isBuyer()) {
        document.getElementById('cartCount').textContent = cart.count();
    }
});

// Load user data
const loadUserData = async () => {
    try {
        // Get current user
        const user = utils.getCurrentUser();
        
        // Fetch user profile data
        userData = await api.auth.getUserProfile(user.user_id);
        
        // If user is a farmer, fetch farmer profile
        if (utils.isFarmer()) {
            farmerData = await fetch(`${API_BASE_URL}/farmers/${user.farmer_id}`).then(res => res.json());
        }
        
        // If user is a buyer, fetch buyer profile
        if (utils.isBuyer()) {
            buyerData = await fetch(`${API_BASE_URL}/buyers/${user.buyer_id}`).then(res => res.json());
        }
        
        // Update header information
        updateProfileHeader();
        
        // Fill form fields
        populateProfileForms();
        
    } catch (error) {
        console.error('Error loading user data:', error);
        utils.showAlert('error', 'Failed to load profile data. Please try again later.');
    }
};

// Update profile header with user information
const updateProfileHeader = () => {
    // Update user name
    document.getElementById('userName').textContent = userData.username;
    
    // Update user role
    const roleText = utils.isFarmer() ? 'Farmer' : utils.isBuyer() ? 'Buyer' : 'User';
    document.getElementById('userRole').innerHTML = `<i class="fas fa-user-tag me-2"></i>${roleText}`;
    
    // Update email
    document.getElementById('userEmail').innerHTML = `<i class="fas fa-envelope me-2"></i>${userData.email}`;
    
    // Update joined date
    const joinedDate = new Date(userData.created_at);
    const joinedDateFormatted = joinedDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    document.getElementById('joinedDate').innerHTML = `<i class="fas fa-calendar-alt me-2"></i>Joined: ${joinedDateFormatted}`;
    
    // Update profile image
    document.getElementById('profileImage').src = userData.profile_image || 'https://via.placeholder.com/150';
    document.getElementById('currentProfileImage').src = userData.profile_image || 'https://via.placeholder.com/100';
};

// Populate form fields with user data
const populateProfileForms = () => {
    // Profile details
    document.getElementById('fullName').value = userData.name || '';
    document.getElementById('username').value = userData.username || '';
    document.getElementById('email').value = userData.email || '';
    document.getElementById('phone').value = userData.phone || '';
    document.getElementById('about').value = userData.about || '';
    
    // Address information
    document.getElementById('streetAddress').value = userData.address || '';
    document.getElementById('city').value = userData.city || '';
    document.getElementById('district').value = userData.district || '';
    document.getElementById('state').value = userData.state || '';
    document.getElementById('pincode').value = userData.pincode || '';
    
    // Farmer-specific fields
    if (utils.isFarmer() && farmerData) {
        document.getElementById('farmName').value = farmerData.farm_name || '';
        document.getElementById('farmDescription').value = farmerData.description || '';
        
        // Set farming types checkboxes
        if (farmerData.product_types) {
            if (farmerData.product_types.includes('vegetables')) document.getElementById('growVegetables').checked = true;
            if (farmerData.product_types.includes('fruits')) document.getElementById('growFruits').checked = true;
            if (farmerData.product_types.includes('grains')) document.getElementById('growGrains').checked = true;
            if (farmerData.product_types.includes('dairy')) document.getElementById('haveDairy').checked = true;
            if (farmerData.product_types.includes('poultry')) document.getElementById('havePoultry').checked = true;
            if (farmerData.product_types.includes('other')) document.getElementById('otherFarming').checked = true;
        }
        
        // Set farming practices fields
        document.getElementById('farmingPracticesDescription').value = farmerData.farming_practices_description || '';
        document.getElementById('certifications').value = farmerData.certifications || '';
        
        // Set farming practices checkboxes
        if (farmerData.farming_practices) {
            if (farmerData.farming_practices.includes('organic')) document.getElementById('organicFarming').checked = true;
            if (farmerData.farming_practices.includes('traditional')) document.getElementById('traditionalFarming').checked = true;
            if (farmerData.farming_practices.includes('pesticide-free')) document.getElementById('noChemicals').checked = true;
            if (farmerData.farming_practices.includes('natural-fertilizers')) document.getElementById('naturalFertilizers').checked = true;
        }
    }
    
    // Buyer-specific fields
    if (utils.isBuyer() && buyerData) {
        document.getElementById('billingName').value = buyerData.company_name || userData.name || '';
        document.getElementById('billingAddress').value = buyerData.address || userData.address || '';
        document.getElementById('billingCity').value = buyerData.city || userData.city || '';
        document.getElementById('billingState').value = buyerData.state || userData.state || '';
        document.getElementById('billingPincode').value = buyerData.pincode || userData.pincode || '';
        document.getElementById('billingPhone').value = buyerData.primary_contact_phone || userData.phone || '';
        document.getElementById('gstNumber').value = buyerData.gst_number || '';
    }
};

// Switch tab
const switchTab = (tabId) => {
    // Hide all tabs
    document.querySelectorAll('.profile-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Deactivate all tab buttons
    document.querySelectorAll('.list-group-item').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(tabId).classList.add('active');
    
    // Activate selected tab button
    document.getElementById(`${tabId}Btn`).classList.add('active');
    
    // Update current tab
    currentTab = tabId;
};

// Handle profile form submission
const handleProfileSubmit = async (e) => {
    e.preventDefault();
    
    // Show spinner
    utils.showSpinner('profileSpinner');
    
    try {
        // Get form data
        const formData = {
            name: document.getElementById('fullName').value,
            username: document.getElementById('username').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            about: document.getElementById('about').value
        };
        
        // Update user profile
        const user = utils.getCurrentUser();
        await api.auth.updateProfile(user.user_id, formData);
        
        // Handle profile picture upload if file selected
        const profilePicInput = document.getElementById('profilePicture');
        if (profilePicInput.files.length > 0) {
            // In a real app, you would upload the file to a storage service
            // For now, we'll just simulate a successful upload
            console.log('Profile picture would be uploaded in a real app');
        }
        
        // Show success message
        utils.showAlert('success', 'Profile updated successfully!');
        
        // Reload user data
        await loadUserData();
        
    } catch (error) {
        console.error('Error updating profile:', error);
        utils.showAlert('error', 'Failed to update profile. Please try again.');
    } finally {
        // Hide spinner
        utils.hideSpinner('profileSpinner');
    }
};

// Handle address form submission
const handleAddressSubmit = async (e) => {
    e.preventDefault();
    
    // Show spinner
    utils.showSpinner('addressSpinner');
    
    try {
        // Get form data
        const formData = {
            address: document.getElementById('streetAddress').value,
            city: document.getElementById('city').value,
            district: document.getElementById('district').value,
            state: document.getElementById('state').value,
            pincode: document.getElementById('pincode').value
        };
        
        // Update user profile
        const user = utils.getCurrentUser();
        await api.auth.updateProfile(user.user_id, formData);
        
        // Show success message
        utils.showAlert('success', 'Address updated successfully!');
        
        // Reload user data
        await loadUserData();
        
    } catch (error) {
        console.error('Error updating address:', error);
        utils.showAlert('error', 'Failed to update address. Please try again.');
    } finally {
        // Hide spinner
        utils.hideSpinner('addressSpinner');
    }
};

// Handle password change form submission
const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    // Get form data
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    // Validate passwords
    if (newPassword !== confirmPassword) {
        utils.showAlert('error', 'New passwords do not match');
        return;
    }
    
    // Show spinner
    utils.showSpinner('passwordSpinner');
    
    try {
        // Update password
        const user = utils.getCurrentUser();
        
        // In a real app, you would verify the current password and update
        // For now, we'll just simulate a successful update
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Show success message
        utils.showAlert('success', 'Password updated successfully!');
        
        // Reset form
        document.getElementById('passwordForm').reset();
        
    } catch (error) {
        console.error('Error updating password:', error);
        utils.showAlert('error', 'Failed to update password. Please try again.');
    } finally {
        // Hide spinner
        utils.hideSpinner('passwordSpinner');
    }
};

// Handle security form submission
const handleSecuritySubmit = async (e) => {
    e.preventDefault();
    
    // Show spinner
    utils.showSpinner('securitySpinner');
    
    try {
        // Get form data
        const twoFactorEnabled = document.getElementById('twoFactorAuth').checked;
        const sessionNotifications = document.getElementById('sessionNotifications').checked;
        
        // In a real app, you would update security settings
        // For now, we'll just simulate a successful update
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Show success message
        utils.showAlert('success', 'Security settings updated successfully!');
        
    } catch (error) {
        console.error('Error updating security settings:', error);
        utils.showAlert('error', 'Failed to update security settings. Please try again.');
    } finally {
        // Hide spinner
        utils.hideSpinner('securitySpinner');
    }
};

// Handle notifications form submission
const handleNotificationsSubmit = async (e) => {
    e.preventDefault();
    
    // Show spinner
    utils.showSpinner('notificationsSpinner');
    
    try {
        // Get form data
        const notifications = {
            orderUpdates: document.getElementById('orderUpdates').checked,
            productAlerts: document.getElementById('productAlerts').checked,
            farmUpdates: document.getElementById('farmUpdates').checked,
            promotions: document.getElementById('promotions').checked,
            pushOrderUpdates: document.getElementById('pushOrderUpdates').checked,
            pushMessages: document.getElementById('pushMessages').checked,
            pushPromotions: document.getElementById('pushPromotions').checked
        };
        
        // In a real app, you would update notification settings
        // For now, we'll just simulate a successful update
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Show success message
        utils.showAlert('success', 'Notification preferences updated successfully!');
        
    } catch (error) {
        console.error('Error updating notification preferences:', error);
        utils.showAlert('error', 'Failed to update notification preferences. Please try again.');
    } finally {
        // Hide spinner
        utils.hideSpinner('notificationsSpinner');
    }
};

// Handle preferences form submission
const handlePreferencesSubmit = async (e) => {
    e.preventDefault();
    
    // Show spinner
    utils.showSpinner('preferencesSpinner');
    
    try {
        // Get form data
        const preferences = {
            language: document.getElementById('language').value,
            preferredCategories: [],
            preferOrganic: document.getElementById('preferOrganic').checked
        };
        
        // Collect preferred categories
        if (document.getElementById('preferFruits').checked) preferences.preferredCategories.push('fruits');
        if (document.getElementById('preferVegetables').checked) preferences.preferredCategories.push('vegetables');
        if (document.getElementById('preferDairy').checked) preferences.preferredCategories.push('dairy');
        if (document.getElementById('preferPoultry').checked) preferences.preferredCategories.push('poultry');
        if (document.getElementById('preferGrains').checked) preferences.preferredCategories.push('grains');
        if (document.getElementById('preferOther').checked) preferences.preferredCategories.push('other');
        
        // In a real app, you would update user preferences
        // For now, we'll just simulate a successful update
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Show success message
        utils.showAlert('success', 'Preferences updated successfully!');
        
    } catch (error) {
        console.error('Error updating preferences:', error);
        utils.showAlert('error', 'Failed to update preferences. Please try again.');
    } finally {
        // Hide spinner
        utils.hideSpinner('preferencesSpinner');
    }
};

// Handle farm details form submission
const handleFarmDetailsSubmit = async (e) => {
    e.preventDefault();
    
    // Show spinner
    utils.showSpinner('farmDetailsSpinner');
    
    try {
        // Get form data
        const farmName = document.getElementById('farmName').value;
        const farmDescription = document.getElementById('farmDescription').value;
        
        // Collect farming types
        const farmingTypes = [];
        if (document.getElementById('growVegetables').checked) farmingTypes.push('vegetables');
        if (document.getElementById('growFruits').checked) farmingTypes.push('fruits');
        if (document.getElementById('growGrains').checked) farmingTypes.push('grains');
        if (document.getElementById('haveDairy').checked) farmingTypes.push('dairy');
        if (document.getElementById('havePoultry').checked) farmingTypes.push('poultry');
        if (document.getElementById('otherFarming').checked) farmingTypes.push('other');
        
        // In a real app, you would update farm details
        // For now, we'll just simulate a successful update
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Show success message
        utils.showAlert('success', 'Farm details updated successfully!');
        
    } catch (error) {
        console.error('Error updating farm details:', error);
        utils.showAlert('error', 'Failed to update farm details. Please try again.');
    } finally {
        // Hide spinner
        utils.hideSpinner('farmDetailsSpinner');
    }
};

// Handle farming practices form submission
const handleFarmingPracticesSubmit = async (e) => {
    e.preventDefault();
    
    // Show spinner
    utils.showSpinner('farmingPracticesSpinner');
    
    try {
        // Get form data
        const farmingPracticesDescription = document.getElementById('farmingPracticesDescription').value;
        const certifications = document.getElementById('certifications').value;
        
        // Collect farming practices
        const farmingPractices = [];
        if (document.getElementById('organicFarming').checked) farmingPractices.push('organic');
        if (document.getElementById('traditionalFarming').checked) farmingPractices.push('traditional');
        if (document.getElementById('noChemicals').checked) farmingPractices.push('pesticide-free');
        if (document.getElementById('naturalFertilizers').checked) farmingPractices.push('natural-fertilizers');
        
        // In a real app, you would update farming practices
        // For now, we'll just simulate a successful update
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Show success message
        utils.showAlert('success', 'Farming practices updated successfully!');
        
    } catch (error) {
        console.error('Error updating farming practices:', error);
        utils.showAlert('error', 'Failed to update farming practices. Please try again.');
    } finally {
        // Hide spinner
        utils.hideSpinner('farmingPracticesSpinner');
    }
};

// Handle billing information form submission
const handleBillingSubmit = async (e) => {
    e.preventDefault();
    
    // Show spinner
    utils.showSpinner('billingSpinner');
    
    try {
        // Get form data
        const billingData = {
            billingName: document.getElementById('billingName').value,
            billingAddress: document.getElementById('billingAddress').value,
            billingCity: document.getElementById('billingCity').value,
            billingState: document.getElementById('billingState').value,
            billingPincode: document.getElementById('billingPincode').value,
            billingPhone: document.getElementById('billingPhone').value,
            sameAsShipping: document.getElementById('sameAsShipping').checked,
            gstNumber: document.getElementById('gstNumber').value
        };
        
        // In a real app, you would update billing information
        // For now, we'll just simulate a successful update
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Show success message
        utils.showAlert('success', 'Billing information updated successfully!');
        
    } catch (error) {
        console.error('Error updating billing information:', error);
        utils.showAlert('error', 'Failed to update billing information. Please try again.');
    } finally {
        // Hide spinner
        utils.hideSpinner('billingSpinner');
    }
};

// Handle new card form submission
const handleNewCardSubmit = async (e) => {
    e.preventDefault();
    
    // Show spinner
    utils.showSpinner('cardSpinner');
    
    try {
        // Get form data
        const cardData = {
            cardNumber: document.getElementById('cardNumber').value,
            cardName: document.getElementById('cardName').value,
            expiryDate: document.getElementById('expiryDate').value,
            cvv: document.getElementById('cvv').value,
            makeDefault: document.getElementById('makeDefaultCard').checked
        };
        
        // In a real app, you would process card data securely
        // For now, we'll just simulate a successful addition
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Show success message
        utils.showAlert('success', 'Card added successfully!');
        
        // Reset form
        document.getElementById('newCardForm').reset();
        
    } catch (error) {
        console.error('Error adding card:', error);
        utils.showAlert('error', 'Failed to add card. Please try again.');
    } finally {
        // Hide spinner
        utils.hideSpinner('cardSpinner');
    }
};

// Handle account deletion
const handleDeleteAccount = async () => {
    // Check if the confirmation checkbox is checked
    if (!document.getElementById('deleteConfirmCheck').checked) {
        alert('Please confirm that you understand this action is permanent');
        return;
    }
    
    // Get password confirmation
    const password = document.getElementById('deleteConfirmPassword').value;
    if (!password) {
        alert('Please enter your password to confirm account deletion');
        return;
    }
    
    // Show spinner
    utils.showSpinner('deleteAccountSpinner');
    
    try {
        // In a real app, you would verify the password and delete the account
        // For now, we'll just simulate the process
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Log the user out and redirect to homepage
        localStorage.removeItem('user');
        window.location.href = 'index.html?deleted=true';
        
    } catch (error) {
        console.error('Error deleting account:', error);
        alert('Failed to delete account. Please try again.');
    } finally {
        // Hide spinner
        utils.hideSpinner('deleteAccountSpinner');
    }
};

// Setup event listeners
const setupEventListeners = () => {
    // Tab switching
    document.querySelectorAll('.list-group-item-action').forEach(btn => {
        btn.addEventListener('click', () => {
            if (!btn.classList.contains('active')) {
                const tabId = btn.id.replace('Btn', '');
                switchTab(tabId);
            }
        });
    });
    
    // Form submissions
    document.getElementById('profileForm').addEventListener('submit', handleProfileSubmit);
    document.getElementById('addressForm').addEventListener('submit', handleAddressSubmit);
    document.getElementById('passwordForm').addEventListener('submit', handlePasswordSubmit);
    document.getElementById('securityForm').addEventListener('submit', handleSecuritySubmit);
    document.getElementById('notificationsForm').addEventListener('submit', handleNotificationsSubmit);
    document.getElementById('preferencesForm').addEventListener('submit', handlePreferencesSubmit);
    
    // Farmer-specific forms
    if (utils.isFarmer()) {
        document.getElementById('farmDetailsForm').addEventListener('submit', handleFarmDetailsSubmit);
        document.getElementById('farmingPracticesForm').addEventListener('submit', handleFarmingPracticesSubmit);
    }
    
    // Buyer-specific forms
    if (utils.isBuyer()) {
        document.getElementById('billingForm').addEventListener('submit', handleBillingSubmit);
        document.getElementById('newCardForm').addEventListener('submit', handleNewCardSubmit);
    }
    
    // Toggle password visibility
    document.querySelectorAll('.toggle-password').forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            const passwordInput = document.getElementById(targetId);
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            
            // Toggle icon
            const icon = btn.querySelector('i');
            icon.classList.toggle('fa-eye');
            icon.classList.toggle('fa-eye-slash');
        });
    });
    
    // Two-factor authentication checkbox
    document.getElementById('twoFactorAuth').addEventListener('change', (e) => {
        const twoFactorSection = document.getElementById('twoFactorSection');
        if (e.target.checked) {
            twoFactorSection.classList.remove('d-none');
        } else {
            twoFactorSection.classList.add('d-none');
        }
    });
    
    // Setup two-factor button
    document.getElementById('setupTwoFactorBtn').addEventListener('click', () => {
        alert('In a real app, this would open a two-factor authentication setup flow.');
    });
    
    // Add farm photo
    document.querySelector('.add-photo-card').addEventListener('click', () => {
        document.getElementById('addFarmPhoto').click();
    });
    
    document.getElementById('addFarmPhoto').addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            // In a real app, you would upload the file
            alert('Photo upload would be processed in a real app');
        }
    });
    
    // Remove farm photo buttons
    document.querySelectorAll('.remove-photo').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            // In a real app, you would remove the photo
            const photoCard = btn.closest('.farm-photo-card').parentElement;
            photoCard.remove();
        });
    });
    
    // Delete account button
    document.getElementById('confirmDeleteAccountBtn').addEventListener('click', handleDeleteAccount);
};
// auth.js - Authentication related functionality

// Handle login form submission
const handleLogin = async (event) => {
    event.preventDefault();
    
    // Get form inputs
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    // Show spinner
    utils.showSpinner('loginSpinner');
    
    // Hide any existing alerts
    utils.hideAlert('error');
    utils.hideAlert('success');
    
    try {
        // Call login API
        const userData = await api.auth.login(email, password);
        
        // Store user data in localStorage
        localStorage.setItem('user', JSON.stringify(userData));
        
        // Show success message
        utils.showAlert('success', 'Login successful! Redirecting...');
        
        // Redirect after short delay
        setTimeout(() => {
            const redirectUrl = utils.getUrlParam('redirect') || 'index.html';
            window.location.href = redirectUrl;
        }, 1500);
        
    } catch (error) {
        // Show error message
        utils.showAlert('error', error.message || 'Login failed. Please check your credentials.');
    } finally {
        // Hide spinner
        utils.hideSpinner('loginSpinner');
    }
};

// Handle registration form submission
const handleRegistration = async (event) => {
    event.preventDefault();
    
    // Get common user data
    const userType = document.querySelector('input[name="userType"]:checked').value;
    const username = document.getElementById('username').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const phone = document.getElementById('phone').value;
    
    // Check if passwords match
    if (password !== confirmPassword) {
        utils.showAlert('error', 'Passwords do not match');
        return;
    }
    
    // Check terms agreement
    if (!document.getElementById('termsCheck').checked) {
        utils.showAlert('error', 'You must agree to the Terms of Service and Privacy Policy');
        return;
    }
    
    // Prepare user data object
    const userData = {
        username,
        email,
        password,
        phone,
        user_type: userType
    };
    
    // Add role-specific data
    if (userType === 'farmer') {
        userData.location = document.getElementById('farmLocation').value;
        userData.farm_name = document.getElementById('farmName').value;
        userData.address = document.getElementById('farmAddress').value;
        userData.district = document.getElementById('district').value;
        userData.state = document.getElementById('state').value;
        userData.pincode = document.getElementById('pincode').value;
        userData.description = document.getElementById('farmDescription').value;
    } else if (userType === 'buyer') {
        userData.company_name = document.getElementById('companyName').value;
        userData.business_type = document.getElementById('businessType').value;
        userData.gst_number = document.getElementById('gstNumber').value;
        userData.primary_contact_name = document.getElementById('contactName').value;
        userData.address = document.getElementById('businessAddress').value;
        userData.city = document.getElementById('city').value;
        userData.state = document.getElementById('buyerState').value;
        userData.pincode = document.getElementById('buyerPincode').value;
    }
    
    // Show spinner
    utils.showSpinner('registerSpinner');
    
    // Hide any existing alerts
    utils.hideAlert('error');
    utils.hideAlert('success');
    
    try {
        // Call register API
        await api.auth.register(userData);
        
        // Show success message
        utils.showAlert('success', 'Registration successful! Redirecting to login...');
        
        // Redirect to login page after short delay
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
        
    } catch (error) {
        // Show error message
        utils.showAlert('error', error.message || 'Registration failed. Please try again.');
    } finally {
        // Hide spinner
        utils.hideSpinner('registerSpinner');
    }
};

// Toggle between farmer and buyer fields
const toggleUserTypeFields = () => {
    const userType = document.querySelector('input[name="userType"]:checked').value;
    const farmerFields = document.getElementById('farmerFields');
    const buyerFields = document.getElementById('buyerFields');
    
    if (userType === 'farmer') {
        farmerFields.classList.remove('d-none');
        buyerFields.classList.add('d-none');
    } else {
        farmerFields.classList.add('d-none');
        buyerFields.classList.remove('d-none');
    }
};

// Check password strength
const checkPasswordStrength = (password) => {
    const strengthBar = document.getElementById('strengthBar');
    const strengthText = document.getElementById('strengthText');
    const strengthContainer = document.getElementById('passwordStrength');
    
    if (!password) {
        strengthContainer.classList.add('d-none');
        return;
    }
    
    // Show strength indicator
    strengthContainer.classList.remove('d-none');
    
    let strength = 0;
    
    // Length check
    if (password.length >= 8) strength += 1;
    if (password.length >= 12) strength += 1;
    
    // Complexity checks
    if (/[a-z]/.test(password)) strength += 1; // lowercase
    if (/[A-Z]/.test(password)) strength += 1; // uppercase
    if (/[0-9]/.test(password)) strength += 1; // numbers
    if (/[^a-zA-Z0-9]/.test(password)) strength += 1; // special chars
    
    // Update UI based on strength
    let strengthClass = '';
    let strengthDescription = '';
    
    switch (true) {
        case (strength <= 2):
            strengthClass = 'bg-danger';
            strengthDescription = 'Weak';
            strengthBar.style.width = '25%';
            break;
        case (strength <= 4):
            strengthClass = 'bg-warning';
            strengthDescription = 'Medium';
            strengthBar.style.width = '50%';
            break;
        case (strength <= 5):
            strengthClass = 'bg-info';
            strengthDescription = 'Strong';
            strengthBar.style.width = '75%';
            break;
        default:
            strengthClass = 'bg-success';
            strengthDescription = 'Very Strong';
            strengthBar.style.width = '100%';
    }
    
    // Remove all classes and add the correct one
    strengthBar.className = 'progress-bar ' + strengthClass;
    strengthText.textContent = strengthDescription;
};

// Check for URL parameters on page load
const checkUrlParams = () => {
    // Check for redirect from session expiry
    if (utils.getUrlParam('session') === 'expired') {
        utils.showAlert('error', 'Your session has expired. Please log in again.');
    }
    
    // Check for registration type
    const userType = utils.getUrlParam('type');
    if (userType === 'farmer' || userType === 'buyer') {
        const radioButton = document.getElementById(`${userType}Type`);
        if (radioButton) {
            radioButton.checked = true;
            toggleUserTypeFields();
        }
    }
    
    // Check for other messages
    const message = utils.getUrlParam('message');
    if (message === 'registered') {
        utils.showAlert('success', 'Registration successful! Please log in.');
    } else if (message === 'logout') {
        utils.showAlert('success', 'You have been logged out successfully.');
    }
};

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
    // Check URL parameters
    checkUrlParams();
    
    // Set up login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Set up registration form
    const registrationForm = document.getElementById('registrationForm');
    if (registrationForm) {
        registrationForm.addEventListener('submit', handleRegistration);
        
        // Set up user type toggle
        const userTypeRadios = document.querySelectorAll('input[name="userType"]');
        userTypeRadios.forEach(radio => {
            radio.addEventListener('change', toggleUserTypeFields);
        });
        
        // Initialize fields visibility
        toggleUserTypeFields();
        
        // Password strength checker
        const passwordInput = document.getElementById('password');
        if (passwordInput) {
            passwordInput.addEventListener('input', () => {
                checkPasswordStrength(passwordInput.value);
            });
        }
    }
});
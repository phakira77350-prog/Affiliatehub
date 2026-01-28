/* ===================================
   ADMIN.JS - ADMIN PANEL FUNCTIONALITY
   =================================== */

// CREDENTIALS (For demonstration - in production use backend authentication)
const ADMIN_USERNAME = 'Phakirarana';
const ADMIN_PASSWORD = 'Phakir@79';

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    // Check which page we're on
    if (document.getElementById('login-form')) {
        initLoginPage();
    } else if (document.getElementById('add-product-form')) {
        initDashboard();
    }
});

/* ===================================
   LOGIN PAGE FUNCTIONALITY
   =================================== */

/**
 * Initialize login page
 */
function initLoginPage() {
    // Check if user is already logged in
    if (isUserLoggedIn()) {
        redirectToDashboard();
    }
    
    // Handle login form submission
    const loginForm = document.getElementById('login-form');
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        handleLogin();
    });
}

/**
 * Handle login form submission
 */
function handleLogin() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    const errorDiv = document.getElementById('login-error');
    
    // Clear previous error
    errorDiv.textContent = '';
    errorDiv.classList.remove('show');
    
    // Validate credentials
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        // Store session in localStorage
        const sessionData = {
            isLoggedIn: true,
            username: username,
            loginTime: new Date().toISOString()
        };
        localStorage.setItem('adminSession', JSON.stringify(sessionData));
        
        // Redirect to dashboard
        window.location.href = 'dashboard.html';
    } else {
        // Show error
        errorDiv.textContent = '❌ Invalid username or password. Please try again.';
        errorDiv.classList.add('show');
        
        // Clear password field
        document.getElementById('password').value = '';
    }
}

/* ===================================
   DASHBOARD FUNCTIONALITY
   =================================== */

/**
 * Initialize dashboard
 */
function initDashboard() {
    // Check if user is logged in
    if (!isUserLoggedIn()) {
        redirectToLogin();
        return;
    }
    
    // Display welcome message
    displayWelcomeMessage();
    
    // Load and display products
    loadDashboardProducts();
    
    // Handle form submissions
    document.getElementById('add-product-form').addEventListener('submit', handleAddProduct);
    document.getElementById('edit-product-form').addEventListener('submit', handleEditProduct);
    
    // Handle logout
    document.getElementById('logout-btn').addEventListener('click', handleLogout);
    
    // Handle modal close
    setupModalHandlers();
}

/**
 * Display welcome message with admin username
 */
function displayWelcomeMessage() {
    const sessionData = JSON.parse(localStorage.getItem('adminSession'));
    const welcomeElement = document.getElementById('admin-welcome');
    if (welcomeElement && sessionData) {
        welcomeElement.textContent = `👋 Welcome, ${sessionData.username}!`;
    }
}

/**
 * Load and display products in the dashboard
 */
function loadDashboardProducts() {
    const products = JSON.parse(localStorage.getItem('affiliateProducts')) || [];
    const tbody = document.getElementById('products-tbody');
    const noProducts = document.getElementById('no-products-dashboard');
    const tableContainer = document.getElementById('products-table-container');
    
    // Clear existing rows
    tbody.innerHTML = '';
    
    if (products.length === 0) {
        tableContainer.style.display = 'none';
        noProducts.style.display = 'block';
        return;
    }
    
    tableContainer.style.display = 'block';
    noProducts.style.display = 'none';
    
    // Create table rows
    products.forEach(product => {
        const row = document.createElement('tr');
        
        const imageUrl = product.image || 'https://via.placeholder.com/60x60?text=No+Image';
        
        row.innerHTML = `
            <td>
                <img src="${imageUrl}" alt="${product.name}" 
                     onerror="this.src='https://via.placeholder.com/60x60?text=Error'">
            </td>
            <td><strong>${product.name}</strong></td>
            <td><span class="product-platform">${product.platform}</span></td>
            <td>${product.description || '-'}</td>
            <td>
                <div class="table-actions">
                    <button class="btn btn-sm btn-warning" onclick="openEditModal('${product.id}')">
                        ✏️ Edit
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteProduct('${product.id}')">
                        🗑️ Delete
                    </button>
                </div>
            </td>
        `;
        
        tbody.appendChild(row);
    });
}

/**
 * Handle add product form submission
 */
function handleAddProduct(e) {
    e.preventDefault();
    
    const formData = {
        id: 'product_' + Date.now(),
        name: document.getElementById('product-name').value.trim(),
        platform: document.getElementById('product-platform').value,
        description: document.getElementById('product-description').value.trim(),
        image: document.getElementById('product-image').value.trim(),
        affiliateLink: document.getElementById('product-affiliate').value.trim()
    };
    
    // Validate form data
    if (!formData.name || !formData.platform || !formData.image || !formData.affiliateLink) {
        showMessage('Please fill all required fields', 'error');
        return;
    }
    
    // Validate URLs
    if (!isValidUrl(formData.image) || !isValidUrl(formData.affiliateLink)) {
        showMessage('Please enter valid URLs for image and affiliate link', 'error');
        return;
    }
    
    // Get existing products
    let products = JSON.parse(localStorage.getItem('affiliateProducts')) || [];
    
    // Add new product
    products.push(formData);
    
    // Save to localStorage
    localStorage.setItem('affiliateProducts', JSON.stringify(products));
    
    // Show success message
    showMessage('✅ Product added successfully!', 'success');
    
    // Reset form
    document.getElementById('add-product-form').reset();
    
    // Reload products table
    loadDashboardProducts();
    
    // Reload products on main website
    if (typeof reloadProducts === 'function') {
        reloadProducts();
    }
}

/**
 * Open edit modal for a product
 */
function openEditModal(productId) {
    const products = JSON.parse(localStorage.getItem('affiliateProducts')) || [];
    const product = products.find(p => p.id === productId);
    
    if (!product) {
        showMessage('Product not found', 'error');
        return;
    }
    
    // Populate modal form
    document.getElementById('edit-product-id').value = product.id;
    document.getElementById('edit-product-name').value = product.name;
    document.getElementById('edit-product-platform').value = product.platform;
    document.getElementById('edit-product-description').value = product.description || '';
    document.getElementById('edit-product-image').value = product.image;
    document.getElementById('edit-product-affiliate').value = product.affiliateLink;
    
    // Show modal
    const modal = document.getElementById('edit-modal');
    modal.classList.add('show');
}

/**
 * Handle edit product form submission
 */
function handleEditProduct(e) {
    e.preventDefault();
    
    const productId = document.getElementById('edit-product-id').value;
    const updatedData = {
        id: productId,
        name: document.getElementById('edit-product-name').value.trim(),
        platform: document.getElementById('edit-product-platform').value,
        description: document.getElementById('edit-product-description').value.trim(),
        image: document.getElementById('edit-product-image').value.trim(),
        affiliateLink: document.getElementById('edit-product-affiliate').value.trim()
    };
    
    // Validate form data
    if (!updatedData.name || !updatedData.platform || !updatedData.image || !updatedData.affiliateLink) {
        showMessage('Please fill all required fields', 'error');
        return;
    }
    
    // Validate URLs
    if (!isValidUrl(updatedData.image) || !isValidUrl(updatedData.affiliateLink)) {
        showMessage('Please enter valid URLs for image and affiliate link', 'error');
        return;
    }
    
    // Get products
    let products = JSON.parse(localStorage.getItem('affiliateProducts')) || [];
    
    // Find and update product
    const index = products.findIndex(p => p.id === productId);
    if (index !== -1) {
        products[index] = updatedData;
    }
    
    // Save to localStorage
    localStorage.setItem('affiliateProducts', JSON.stringify(products));
    
    // Show success message
    showMessage('✅ Product updated successfully!', 'success');
    
    // Close modal
    closeEditModal();
    
    // Reload products table
    loadDashboardProducts();
}

/**
 * Delete a product
 */
function deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product?')) {
        return;
    }
    
    // Get products
    let products = JSON.parse(localStorage.getItem('affiliateProducts')) || [];
    
    // Remove product
    products = products.filter(p => p.id !== productId);
    
    // Save to localStorage
    localStorage.setItem('affiliateProducts', JSON.stringify(products));
    
    // Show success message
    showMessage('✅ Product deleted successfully!', 'success');
    
    // Reload products table
    loadDashboardProducts();
}

/**
 * Handle logout
 */
function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        // Clear session
        localStorage.removeItem('adminSession');
        
        // Redirect to login
        window.location.href = 'admin.html';
    }
}

/* ===================================
   MODAL HANDLERS
   =================================== */

/**
 * Setup modal close handlers
 */
function setupModalHandlers() {
    const modal = document.getElementById('edit-modal');
    const closeBtn = document.querySelector('.modal-close');
    const closeModalBtn = document.querySelector('.modal-close-btn');
    
    // Close on X button
    if (closeBtn) {
        closeBtn.addEventListener('click', closeEditModal);
    }
    
    // Close on Cancel button
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeEditModal);
    }
    
    // Close on outside click
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeEditModal();
            }
        });
    }
}

/**
 * Close edit modal
 */
function closeEditModal() {
    const modal = document.getElementById('edit-modal');
    modal.classList.remove('show');
    document.getElementById('edit-product-form').reset();
}

/* ===================================
   HELPER FUNCTIONS
   =================================== */

/**
 * Check if user is logged in
 */
function isUserLoggedIn() {
    const sessionData = localStorage.getItem('adminSession');
    if (!sessionData) {
        return false;
    }
    
    try {
        const session = JSON.parse(sessionData);
        return session.isLoggedIn === true;
    } catch (e) {
        return false;
    }
}

/**
 * Redirect to login page
 */
function redirectToLogin() {
    window.location.href = 'admin.html';
}

/**
 * Redirect to dashboard
 */
function redirectToDashboard() {
    window.location.href = 'dashboard.html';
}

/**
 * Show message in the form
 */
function showMessage(message, type) {
    const messageDiv = document.getElementById('form-message');
    if (!messageDiv) return;
    
    messageDiv.textContent = message;
    messageDiv.className = 'message ' + type;
    
    // Auto-hide success messages
    if (type === 'success') {
        setTimeout(() => {
            messageDiv.className = 'message';
            messageDiv.textContent = '';
        }, 4000);
    }
}

/**
 * Validate URL format
 */
function isValidUrl(string) {
    try {
        new URL(string);
        return true;
    } catch (_) {
        // Also accept URLs without protocol
        return /^[a-zA-Z0-9]/.test(string);
    }
}

/* ===================================
   INITIALIZE SAMPLE DATA (OPTIONAL)
   =================================== */

/**
 * Add sample products to localStorage (uncomment to use)
 * Useful for testing - comment out after first use
 */
function initializeSampleProducts() {
    const existingProducts = localStorage.getItem('affiliateProducts');
    
    // Only add sample data if no products exist
    if (!existingProducts) {
        const sampleProducts = [
            {
                id: 'product_1',
                name: 'Wireless Headphones Pro',
                platform: 'Amazon',
                description: 'High-quality wireless headphones with noise cancellation',
                image: 'https://via.placeholder.com/250x200?text=Wireless+Headphones',
                affiliateLink: 'https://amazon.com/s?k=wireless+headphones'
            },
            {
                id: 'product_2',
                name: 'Smart Watch Ultra',
                platform: 'Flipkart',
                description: 'Advanced fitness tracking and notifications',
                image: 'https://via.placeholder.com/250x200?text=Smart+Watch',
                affiliateLink: 'https://flipkart.com/search?q=smart+watch'
            },
            {
                id: 'product_3',
                name: 'USB-C Fast Charger',
                platform: 'Amazon',
                description: 'Super fast charging technology',
                image: 'https://via.placeholder.com/250x200?text=USB+Charger',
                affiliateLink: 'https://amazon.com/s?k=usb-c+charger'
            }
        ];
        
        localStorage.setItem('affiliateProducts', JSON.stringify(sampleProducts));
    }
}

// Uncomment the line below to initialize sample products on first load
// initializeSampleProducts();

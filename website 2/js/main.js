/* ===================================
   MAIN.JS - FRONTEND PRODUCT DISPLAY
   =================================== */

// Initialize products on page load
document.addEventListener('DOMContentLoaded', function() {
    loadAndDisplayProducts();
});

/**
 * Load products from localStorage and display them
 */
function loadAndDisplayProducts() {
    // Get products from localStorage
    const products = JSON.parse(localStorage.getItem('affiliateProducts')) || [];
    
    const productsGrid = document.getElementById('products-grid');
    const noProducts = document.getElementById('no-products');
    
    // Clear existing products
    productsGrid.innerHTML = '';
    
    if (products.length === 0) {
        // Show "no products" message
        noProducts.style.display = 'block';
        return;
    }
    
    // Hide "no products" message
    noProducts.style.display = 'none';
    
    // Create product cards
    products.forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });
}

/**
 * Create a product card element
 * @param {Object} product - Product object with id, name, image, link, platform, description
 * @returns {HTMLElement} - Product card element
 */
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    
    const imageUrl = product.image || 'https://via.placeholder.com/250x200?text=No+Image';
    const description = product.description || 'High-quality product with great value';
    
    card.innerHTML = `
        <img src="${imageUrl}" alt="${product.name}" class="product-image" 
             onclick="openAffiliateLink('${product.affiliateLink}')" 
             onerror="this.src='https://via.placeholder.com/250x200?text=Image+Error'">
        <div class="product-info">
            <h3 class="product-name" onclick="openAffiliateLink('${product.affiliateLink}')">
                ${product.name}
            </h3>
            <span class="product-platform">${product.platform}</span>
            <p class="product-description">${description}</p>
            <div class="product-actions">
                <button class="btn-buy" onclick="openAffiliateLink('${product.affiliateLink}')">
                    Buy Now →
                </button>
            </div>
        </div>
    `;
    
    return card;
}

/**
 * Open affiliate link in a new tab
 * @param {string} link - Affiliate link URL
 */
function openAffiliateLink(link) {
    if (!link) {
        alert('Link not available');
        return;
    }
    
    // Ensure link has protocol
    let finalLink = link;
    if (!link.startsWith('http://') && !link.startsWith('https://')) {
        finalLink = 'https://' + link;
    }
    
    // Open in new tab
    window.open(finalLink, '_blank');
}

/**
 * Reload products (useful when called from other scripts)
 */
function reloadProducts() {
    loadAndDisplayProducts();
}

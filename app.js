// Golden Wok Restaurant JavaScript

// Cart functionality
let cart = [];
let imageMap = {};

// DOM Elements
const cartElement = document.getElementById('cart');
const cartItemsElement = document.getElementById('cart-items');
const cartTotalElement = document.getElementById('cart-total');
const cartCountElement = document.getElementById('cart-count');
const checkoutBtn = document.getElementById('checkout-btn');
const closeCartBtn = document.querySelector('.close-cart');
const checkoutForm = document.getElementById('checkout-form');
const addToCartButtons = document.querySelectorAll('.add-to-cart');
const cartIcon = document.getElementById('cart-icon');

// Load cart from localStorage and image map on page load
document.addEventListener('DOMContentLoaded', function() {
    // Load image map
    fetch('/assets/image-map.json')
        .then(response => response.json())
        .then(data => {
            imageMap = data.images;
            // Now load cart and set up UI
            loadCartFromLocalStorage();
            updateCartUI();
            
            // Add event listeners to all "Add to Cart" buttons
            addToCartButtons.forEach(button => {
                button.addEventListener('click', function() {
                    const menuItem = this.closest('.menu-card');
                    const name = menuItem.querySelector('h3').textContent;
                    const priceText = menuItem.querySelector('.price').textContent;
                    // Handle prices with slashes (like "Rs. 200 / 500")
                    const priceMatch = priceText.match(/Rs\.\s*([\d.]+)/);
                    const price = priceMatch ? parseFloat(priceMatch[1]) : 0;
                    
                    // Extract category from data-category attribute
                    const category = menuItem.getAttribute('data-category');
                    
                    addToCart(name, price, category);
                });
            });
        })
        .catch(error => {
            console.error('Error loading image map:', error);
            // Fallback to default image mapping
            loadCartFromLocalStorage();
            updateCartUI();
            
            // Add event listeners to all "Add to Cart" buttons
            addToCartButtons.forEach(button => {
                button.addEventListener('click', function() {
                    const menuItem = this.closest('.menu-card');
                    const name = menuItem.querySelector('h3').textContent;
                    const priceText = menuItem.querySelector('.price').textContent;
                    // Handle prices with slashes (like "Rs. 200 / 500")
                    const priceMatch = priceText.match(/Rs\.\s*([\d.]+)/);
                    const price = priceMatch ? parseFloat(priceMatch[1]) : 0;
                    
                    // Extract category from data-category attribute
                    const category = menuItem.getAttribute('data-category');
                    
                    addToCart(name, price, category);
                });
            });
        });
    
    // Cart event listeners
    closeCartBtn.addEventListener('click', closeCart);
    checkoutBtn.addEventListener('click', openCheckout);
    cartIcon.addEventListener('click', openCart);
    
    // Checkout form event listener
    checkoutForm.addEventListener('submit', handleCheckout);
    
    // Mobile menu toggle
    const menuToggle = document.querySelector('.menu-toggle');
    const mainNav = document.querySelector('.main-nav');
    
    if (menuToggle && mainNav) {
        menuToggle.addEventListener('click', function() {
            mainNav.classList.toggle('show');
        });
    }
    
    // Category filtering
    const categoryButtons = document.querySelectorAll('.category-btn');
    categoryButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            categoryButtons.forEach(btn => btn.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Get category
            const category = this.getAttribute('data-category');
            
            // Filter menu items
            const menuCards = document.querySelectorAll('.menu-card');
            menuCards.forEach(card => {
                if (category === 'all' || card.getAttribute('data-category') === category) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
    
    // Hero order buttons
    const orderButtons = document.querySelectorAll('.order-btn');
    orderButtons.forEach(button => {
        button.addEventListener('click', function() {
            const cuisine = this.getAttribute('data-cuisine');
            // Scroll to menu section
            document.getElementById('menu').scrollIntoView({ behavior: 'smooth' });
            
            // If it's a specific cuisine, filter by it
            if (cuisine === 'chinese' || cuisine === 'thai') {
                // Find the corresponding category button and click it
                const categoryButton = document.querySelector(`.category-btn[data-category="${cuisine}"]`);
                if (categoryButton) {
                    categoryButton.click();
                }
            }
        });
    });
});

// Cart functions
function addToCart(name, price, category) {
    // Check if item already exists in cart
    const existingItem = cart.find(item => item.name === name);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: name,
            price: price,
            quantity: 1,
            category: category
        });
    }
    
    saveCartToLocalStorage();
    updateCartUI();
    openCart();
}

function removeFromCart(name) {
    cart = cart.filter(item => item.name !== name);
    saveCartToLocalStorage();
    updateCartUI();
}

function updateQuantity(name, quantity) {
    const item = cart.find(item => item.name === name);
    
    if (item) {
        if (quantity <= 0) {
            removeFromCart(name);
        } else {
            item.quantity = quantity;
            saveCartToLocalStorage();
            updateCartUI();
        }
    }
}

function openCart() {
    cartElement.classList.add('open');
}

function closeCart() {
    cartElement.classList.remove('open');
}

function openCheckout() {
    closeCart();
    document.getElementById('checkout').scrollIntoView({ behavior: 'smooth' });
}

// UI Update functions
function updateCartUI() {
    // Update cart items
    cartItemsElement.innerHTML = '';
    
    if (cart.length === 0) {
        cartItemsElement.innerHTML = '<p>Your cart is empty</p>';
    } else {
        cart.forEach(item => {
            const cartItemElement = document.createElement('div');
            cartItemElement.className = 'cart-item';
            cartItemElement.innerHTML = `
                <img src="${getImagePath(item.name)}" alt="${item.name}" class="cart-item-img" onerror="this.src='/assets/images/default.jpg'">
                <div class="cart-item-details">
                    <div class="cart-item-header">
                        <h4 class="cart-item-title">${item.name}</h4>
                        <span class="cart-item-price">Rs. ${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                    <div class="cart-item-actions">
                        <div class="quantity-control">
                            <button class="quantity-btn minus" data-name="${item.name}">-</button>
                            <span class="quantity">${item.quantity}</span>
                            <button class="quantity-btn plus" data-name="${item.name}">+</button>
                        </div>
                        <button class="remove-item" data-name="${item.name}">Remove</button>
                    </div>
                </div>
            `;
            cartItemsElement.appendChild(cartItemElement);
        });
        
        // Add event listeners to quantity buttons
        document.querySelectorAll('.quantity-btn.minus').forEach(button => {
            button.addEventListener('click', function() {
                const name = this.getAttribute('data-name');
                const item = cart.find(item => item.name === name);
                if (item) {
                    updateQuantity(name, item.quantity - 1);
                }
            });
        });
        
        document.querySelectorAll('.quantity-btn.plus').forEach(button => {
            button.addEventListener('click', function() {
                const name = this.getAttribute('data-name');
                const item = cart.find(item => item.name === name);
                if (item) {
                    updateQuantity(name, item.quantity + 1);
                }
            });
        });
        
        // Add event listeners to remove buttons
        document.querySelectorAll('.remove-item').forEach(button => {
            button.addEventListener('click', function() {
                const name = this.getAttribute('data-name');
                removeFromCart(name);
            });
        });
    }
    
    // Update cart total
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotalElement.textContent = `Rs. ${total.toFixed(2)}`;
    
    // Update cart icon badge
    updateCartBadge();
}

function updateCartBadge() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (cartCountElement) {
        cartCountElement.textContent = totalItems;
    }
}

// LocalStorage functions
function saveCartToLocalStorage() {
    localStorage.setItem('goldenWokCart', JSON.stringify(cart));
}

function loadCartFromLocalStorage() {
    const savedCart = localStorage.getItem('goldenWokCart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
}

// Image mapping function
function getImagePath(itemName) {
    // Use the image map if available, otherwise construct path
    if (imageMap && imageMap[itemName]) {
        return imageMap[itemName];
    }
    
    // Fallback to constructing path
    const imageName = itemName
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .replace(/\s+/g, '-');
    
    return `/assets/images/${imageName}.jpg`;
}

// Checkout functions
function handleCheckout(event) {
    event.preventDefault();
    
    // Get form data
    const formData = new FormData(checkoutForm);
    const customerData = {
        name: formData.get('customer-name'),
        phone: formData.get('customer-phone'),
        address: formData.get('customer-address'),
        deliveryMethod: formData.get('delivery-method'),
        paymentMethod: formData.get('payment-method')
    };
    
    // Validate required fields
    if (!customerData.name || !customerData.phone || !customerData.address) {
        alert('Please fill in all required fields (Name, Phone, and Address)');
        return;
    }
    
    // Validate phone number (simple validation)
    const phoneRegex = /^03\d{9}$/;
    if (!phoneRegex.test(customerData.phone)) {
        alert('Please enter a valid Pakistani phone number (e.g., 03123456789)');
        return;
    }
    
    // Generate WhatsApp message
    generateWhatsAppMessage(customerData);
}

function generateWhatsAppMessage(customerData) {
    // Generate order number (timestamp)
    const orderNumber = Date.now();
    
    // Create message header
    let message = `🛒 New Order Received (Order #${orderNumber})\n\n`;
    
    // Add cart items with thumbnails
    cart.forEach(item => {
        message += `${item.quantity}x ${item.name}\n`;
        message += `${window.location.origin}${getImagePath(item.name)}\n\n`;
    });
    
    // Add customer information
    message += `👤 Customer: ${customerData.name}\n`;
    message += `📞 Phone: ${customerData.phone}\n`;
    message += `🏠 Address: ${customerData.address}\n`;
    message += `🚚 Delivery: ${customerData.deliveryMethod}\n`;
    message += `💳 Payment: ${customerData.paymentMethod}\n`;
    
    // Encode message for URL
    const encodedMessage = encodeURIComponent(message);
    
    // Redirect to WhatsApp with correct country code format
    const whatsappURL = `https://wa.me/923154222601?text=${encodedMessage}`;
    window.open(whatsappURL, '_blank');
    
    // Clear cart after successful order
    cart = [];
    saveCartToLocalStorage();
    updateCartUI();
    
    // Reset form
    checkoutForm.reset();
    
    // Show confirmation
    alert('Your order has been sent to WhatsApp! Please check the message and send it to confirm your order.');
}
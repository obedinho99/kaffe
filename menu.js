document.addEventListener('DOMContentLoaded', function() {
    console.log('Menu page loaded successfully!');
    
    // Mobile menu toggle
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            hamburger.querySelector('i').classList.toggle('fa-bars');
            hamburger.querySelector('i').classList.toggle('fa-times');
        });
        
        // Close mobile menu when clicking on a link
        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                hamburger.querySelector('i').classList.remove('fa-times');
                hamburger.querySelector('i').classList.add('fa-bars');
            });
        });
    }
    
    // Menu category switching
    const categoryBtns = document.querySelectorAll('.category-btn');
    const menuSections = document.querySelectorAll('.menu-section');
    
    if (categoryBtns.length > 0 && menuSections.length > 0) {
        categoryBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Get category from data attribute
                const category = btn.getAttribute('data-category');
                
                // Update active button
                categoryBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // Show corresponding section with animation
                menuSections.forEach(section => {
                    section.classList.remove('active');
                    if (section.id === category) {
                        // Add a small delay for animation effect
                        setTimeout(() => {
                            section.classList.add('active');
                        }, 50);
                    }
                });
                
                // Scroll to section smoothly
                const targetSection = document.getElementById(category);
                if (targetSection) {
                    const offset = 100; // Adjust based on your header height
                    const sectionPosition = targetSection.offsetTop - offset;
                    window.scrollTo({
                        top: sectionPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }
    
    // Add to cart functionality
    const addToCartBtns = document.querySelectorAll('.add-to-cart');
    
    addToCartBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            
            const menuItem = this.closest('.menu-item');
            const itemName = menuItem.querySelector('.menu-name').textContent;
            const itemPrice = menuItem.querySelector('.price-amount').textContent;
            
            // Animate the button
            this.style.transform = 'scale(1.3)';
            this.style.backgroundColor = '#D2691E'; // Secondary color
            
            // Change icon to checkmark temporarily
            const originalIcon = this.querySelector('i').className;
            this.querySelector('i').className = 'fas fa-check';
            
            setTimeout(() => {
                this.style.transform = 'scale(1)';
                this.style.backgroundColor = '#8B4513'; // Primary color
                this.querySelector('i').className = originalIcon;
            }, 800);
            
            // Create floating cart notification
            createCartNotification(itemName, itemPrice);
            
            // Update cart counter in localStorage
            updateCartCounter();
            
            // Add item to cart storage
            addItemToCart(menuItem);
            
            // Play sound effect (optional)
            playAddToCartSound();
        });
    });
    
    // Cart counter functionality
    function updateCartCounter() {
        let cartCount = localStorage.getItem('unkoCartCount') || 0;
        cartCount = parseInt(cartCount) + 1;
        localStorage.setItem('unkoCartCount', cartCount);
        
        // Update cart counter display if it exists
        const cartCounter = document.querySelector('.cart-counter');
        if (cartCounter) {
            cartCounter.textContent = cartCount;
            cartCounter.style.display = cartCount > 0 ? 'flex' : 'none';
        }
    }
    
    // Create floating notification
    function createCartNotification(itemName, itemPrice) {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = 'cart-notification';
        notification.innerHTML = `
            <i class="fas fa-check-circle"></i>
            <span>Added <strong>${itemName}</strong> to cart for <strong>TZS ${itemPrice}</strong></span>
        `;
        
        // Style the notification
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #8B4513;
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 1000;
            display: flex;
            align-items: center;
            gap: 10px;
            animation: slideIn 0.3s ease, fadeOut 0.3s ease 2.7s forwards;
            max-width: 350px;
        `;
        
        // Add keyframes for animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes fadeOut {
                from { opacity: 1; }
                to { opacity: 0; }
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(notification);
        
        // Remove notification after 3 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3000);
    }
    
    // Add item to cart storage
    function addItemToCart(menuItem) {
        const item = {
            id: generateItemId(menuItem),
            name: menuItem.querySelector('.menu-name').textContent,
            price: menuItem.querySelector('.price-amount').textContent,
            description: menuItem.querySelector('.menu-desc').textContent,
            image: menuItem.querySelector('img')?.src || '',
            timestamp: new Date().getTime()
        };
        
        let cart = JSON.parse(localStorage.getItem('unkoCart') || '[]');
        cart.push(item);
        localStorage.setItem('unkoCart', JSON.stringify(cart));
    }
    
    // Generate unique item ID
    function generateItemId(menuItem) {
        const name = menuItem.querySelector('.menu-name').textContent;
        const timestamp = new Date().getTime();
        return `${name.toLowerCase().replace(/\s+/g, '-')}-${timestamp}`;
    }
    
    // Play sound effect (optional)
    function playAddToCartSound() {
        // Create a simple beep sound
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = 800;
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.1);
        } catch (e) {
            console.log('Audio context not supported or user gesture required');
        }
    }
    
    // Initialize cart counter on page load
    function initializeCartCounter() {
        const cartCount = localStorage.getItem('unkoCartCount') || 0;
        
        // Create or update cart counter in header
        let cartCounter = document.querySelector('.cart-counter');
        if (!cartCounter) {
            // Find the header cart icon or create one
            const cartIcon = document.querySelector('.fa-shopping-cart');
            if (cartIcon) {
                cartCounter = document.createElement('span');
                cartCounter.className = 'cart-counter';
                cartCounter.style.cssText = `
                    position: absolute;
                    top: -8px;
                    right: -8px;
                    background: #D2691E;
                    color: white;
                    border-radius: 50%;
                    width: 20px;
                    height: 20px;
                    font-size: 12px;
                    display: ${cartCount > 0 ? 'flex' : 'none'};
                    align-items: center;
                    justify-content: center;
                    font-weight: bold;
                `;
                cartIcon.parentNode.style.position = 'relative';
                cartIcon.parentNode.appendChild(cartCounter);
            }
        }
        
        if (cartCounter) {
            cartCounter.textContent = cartCount;
            cartCounter.style.display = cartCount > 0 ? 'flex' : 'none';
        }
    }
    
    // Filter functionality (if you want to add search/filter later)
    function initializeFilter() {
        const searchInput = document.querySelector('.menu-search');
        if (searchInput) {
            searchInput.addEventListener('input', function() {
                const searchTerm = this.value.toLowerCase();
                const menuItems = document.querySelectorAll('.menu-item');
                
                menuItems.forEach(item => {
                    const name = item.querySelector('.menu-name').textContent.toLowerCase();
                    const desc = item.querySelector('.menu-desc').textContent.toLowerCase();
                    
                    if (name.includes(searchTerm) || desc.includes(searchTerm)) {
                        item.style.display = 'block';
                        setTimeout(() => {
                            item.style.opacity = '1';
                            item.style.transform = 'translateY(0)';
                        }, 50);
                    } else {
                        item.style.opacity = '0';
                        item.style.transform = 'translateY(20px)';
                        setTimeout(() => {
                            item.style.display = 'none';
                        }, 300);
                    }
                });
            });
        }
    }
    
    // Price formatting helper
    function formatPrice(amount) {
        return new Intl.NumberFormat('en-TZ', {
            style: 'currency',
            currency: 'TZS',
            minimumFractionDigits: 0
        }).format(amount);
    }
    
    // Initialize everything when page loads
    initializeCartCounter();
    initializeFilter();
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Ctrl/Cmd + 1, 2, 3 for menu categories
        if ((e.ctrlKey || e.metaKey) && e.key >= '1' && e.key <= '3') {
            e.preventDefault();
            const index = parseInt(e.key) - 1;
            if (categoryBtns[index]) {
                categoryBtns[index].click();
            }
        }
        
        // Escape to close mobile menu
        if (e.key === 'Escape' && navLinks.classList.contains('active')) {
            navLinks.classList.remove('active');
            if (hamburger) {
                hamburger.querySelector('i').classList.remove('fa-times');
                hamburger.querySelector('i').classList.add('fa-bars');
            }
        }
    });
    
    // Add animation to menu items on scroll
    function animateOnScroll() {
        const menuItems = document.querySelectorAll('.menu-item');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, {
            threshold: 0.1
        });
        
        menuItems.forEach(item => {
            item.style.opacity = '0';
            item.style.transform = 'translateY(20px)';
            item.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            observer.observe(item);
        });
    }
    
    // Initialize scroll animations
    setTimeout(animateOnScroll, 100);
});
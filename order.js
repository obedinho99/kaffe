      // Order System JavaScript
      document.addEventListener("DOMContentLoaded", function () {
        // Initialize variables
        let cart = JSON.parse(localStorage.getItem("unkoCart")) || [];
        const SERVICE_CHARGE_RATE = 0.05; // 5% service charge

        // DOM Elements
        const cartItemsContainer = document.getElementById("cartItems");
        const cartCounter = document.querySelector(".cart-counter");
        const subtotalEl = document.getElementById("subtotal");
        const serviceChargeEl = document.getElementById("serviceCharge");
        const totalAmountEl = document.getElementById("totalAmount");
        const clearCartBtn = document.getElementById("clearCart");
        const updateCartBtn = document.getElementById("updateCart");
        const placeOrderBtn = document.getElementById("placeOrder");
        const successModal = document.getElementById("successModal");
        const orderNumberEl = document.getElementById("orderNumber");
        const modalTotalEl = document.getElementById("modalTotal");
        const modalOrderTypeEl = document.getElementById("modalOrderType");
        const printReceiptBtn = document.getElementById("printReceipt");

        // Mobile Menu
        const hamburger = document.querySelector(".hamburger");
        const navLinks = document.querySelector(".nav-links");

        if (hamburger && navLinks) {
          hamburger.addEventListener("click", () => {
            navLinks.classList.toggle("active");
          });
        }

        // Category Navigation
        const categoryBtns = document.querySelectorAll(".order-category-btn");
        const menuSections = {
          coffee: document.getElementById("coffeeItems"),
          desserts: document.getElementById("dessertsItems"),
          extras: document.getElementById("extrasItems"),
        };

        categoryBtns.forEach((btn) => {
          btn.addEventListener("click", () => {
            const category = btn.dataset.category;

            // Update active button
            categoryBtns.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");

            // Show corresponding section
            Object.keys(menuSections).forEach((key) => {
              if (menuSections[key]) {
                menuSections[key].style.display =
                  key === category ? "grid" : "none";
              }
            });
          });
        });

        // Quantity Controls
        document.querySelectorAll(".qty-btn").forEach((btn) => {
          btn.addEventListener("click", function () {
            const orderItem = this.closest(".order-item");
            const qtyDisplay = orderItem.querySelector(".qty-display");
            let qty = parseInt(qtyDisplay.textContent);

            if (this.classList.contains("minus") && qty > 1) {
              qty--;
            } else if (this.classList.contains("plus")) {
              qty++;
            }

            qtyDisplay.textContent = qty;
          });
        });

        // Add to Cart
        document.querySelectorAll(".add-to-cart-btn").forEach((btn) => {
          btn.addEventListener("click", function () {
            const orderItem = this.closest(".order-item");
            const itemId = orderItem.dataset.id;
            const itemName = orderItem.querySelector(".item-name").textContent;
            const itemPrice = parseInt(orderItem.dataset.price);
            const itemQty = parseInt(
              orderItem.querySelector(".qty-display").textContent,
            );
            const itemImg = orderItem.querySelector("img").src;
            const itemCategory = orderItem.dataset.category;

            // Add item to cart
            addToCart({
              id: itemId,
              name: itemName,
              price: itemPrice,
              quantity: itemQty,
              img: itemImg,
              category: itemCategory,
            });

            // Show animation
            const cartIcon = document.querySelector(".cart-icon");
            animateAddToCart(this, cartIcon);
          });
        });

        // Cart Functions
        function addToCart(item) {
          // Check if item already exists in cart
          const existingItemIndex = cart.findIndex(
            (cartItem) => cartItem.id === item.id,
          );

          if (existingItemIndex > -1) {
            // Update quantity if item exists
            cart[existingItemIndex].quantity += item.quantity;
          } else {
            // Add new item to cart
            cart.push(item);
          }

          // Save to localStorage
          localStorage.setItem("unkoCart", JSON.stringify(cart));

          // Update cart display
          updateCartDisplay();
        }

        function updateCartDisplay() {
          // Clear cart items container
          cartItemsContainer.innerHTML = "";

          if (cart.length === 0) {
            // Show empty cart message
            cartItemsContainer.innerHTML = `
                        <div class="cart-empty">
                            <i class="fas fa-shopping-cart"></i>
                            <p>Your cart is empty</p>
                            <p>Add items from the menu</p>
                        </div>
                    `;
            cartCounter.textContent = "0";
            cartCounter.style.display = "none";
            updateTotals();
            return;
          }

          // Update cart counter
          const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
          cartCounter.textContent = totalItems;
          cartCounter.style.display = "flex";

          // Add cart items
          cart.forEach((item, index) => {
            const cartItemEl = document.createElement("div");
            cartItemEl.className = "cart-item";
            cartItemEl.innerHTML = `
                        <div class="cart-item-info">
                            <h4>${item.name}</h4>
                            <div class="cart-item-price">TZS ${item.price.toLocaleString()}</div>
                        </div>
                        <div class="cart-item-controls">
                            <span class="cart-item-qty">${item.quantity}x</span>
                            <button class="cart-delete-btn" data-index="${index}">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    `;
            cartItemsContainer.appendChild(cartItemEl);
          });

          // Add delete functionality
          document.querySelectorAll(".cart-delete-btn").forEach((btn) => {
            btn.addEventListener("click", function () {
              const index = parseInt(this.dataset.index);
              removeFromCart(index);
            });
          });

          updateTotals();
        }

        function removeFromCart(index) {
          // Play delete animation
          const cartItem = cartItemsContainer.children[index];
          cartItem.style.transform = "translateX(100%)";
          cartItem.style.opacity = "0";

          setTimeout(() => {
            cart.splice(index, 1);
            localStorage.setItem("unkoCart", JSON.stringify(cart));
            updateCartDisplay();
          }, 300);
        }

        function updateTotals() {
          const subtotal = cart.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0,
          );
          const serviceCharge = Math.round(subtotal * SERVICE_CHARGE_RATE);
          const total = subtotal + serviceCharge;

          subtotalEl.textContent = subtotal.toLocaleString();
          serviceChargeEl.textContent = serviceCharge.toLocaleString();
          totalAmountEl.textContent = total.toLocaleString();
        }

        // Clear Cart
        clearCartBtn.addEventListener("click", () => {
          if (cart.length === 0) return;

          if (confirm("Are you sure you want to clear your cart?")) {
            cart = [];
            localStorage.setItem("unkoCart", JSON.stringify(cart));
            updateCartDisplay();

            // Show notification
            showNotification("Cart cleared successfully!", "success");
          }
        });

        // Update Cart
        updateCartBtn.addEventListener("click", () => {
          showNotification("Cart updated!", "success");
        });

        // Place Order
        placeOrderBtn.addEventListener("click", () => {
          // Validate cart
          if (cart.length === 0) {
            showNotification("Please add items to your cart first!", "error");
            return;
          }

          // Validate form
          const fullName = document.getElementById("fullName").value;
          const phone = document.getElementById("phone").value;
          const orderType = document.getElementById("orderType").value;

          if (!fullName || !phone || !orderType) {
            showNotification("Please fill in all required fields!", "error");
            return;
          }

          // Generate order number
          const orderNumber =
            "UK-" +
            new Date().getFullYear() +
            "-" +
            Math.random().toString(36).substr(2, 6).toUpperCase();

          // Update modal details
          orderNumberEl.textContent = orderNumber;
          modalTotalEl.textContent = totalAmountEl.textContent;
          modalOrderTypeEl.textContent =
            document.getElementById("orderType").options[
              document.getElementById("orderType").selectedIndex
            ].text;

          // Show success modal
          successModal.classList.add("active");

          // Clear cart after order
          cart = [];
          localStorage.setItem("unkoCart", JSON.stringify(cart));
          updateCartDisplay();

          // Reset form
          document.querySelector("form").reset();
        });

        // Print Receipt
        printReceiptBtn.addEventListener("click", () => {
          window.print();
        });

        // Close modal when clicking outside
        successModal.addEventListener("click", (e) => {
          if (e.target === successModal) {
            successModal.classList.remove("active");
          }
        });

        // Animation Functions
        function animateAddToCart(button, cartIcon) {
          // Button animation
          button.innerHTML = '<i class="fas fa-check"></i> Added!';
          button.style.background = "#28a745";

          setTimeout(() => {
            button.innerHTML = '<i class="fas fa-cart-plus"></i> Add to Cart';
            button.style.background = "";
          }, 1500);

          // Cart icon animation
          cartIcon.style.transform = "scale(1.2)";
          setTimeout(() => {
            cartIcon.style.transform = "scale(1)";
          }, 300);

          // Show notification
          showNotification("Item added to cart!", "success");
        }

        function showNotification(message, type) {
          // Create notification element
          const notification = document.createElement("div");
          notification.className = `notification ${type}`;
          notification.innerHTML = `
                    <i class="fas fa-${type === "success" ? "check-circle" : "exclamation-circle"}"></i>
                    <span>${message}</span>
                `;

          // Style notification
          notification.style.cssText = `
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background: ${type === "success" ? "#28a745" : "#dc3545"};
                    color: white;
                    padding: 15px 25px;
                    border-radius: 10px;
                    box-shadow: 0 5px 15px rgba(0,0,0,0.2);
                    z-index: 1000;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    animation: slideIn 0.3s ease, fadeOut 0.3s ease 2.7s forwards;
                    max-width: 350px;
                `;

          // Add keyframes
          if (!document.querySelector("#notificationStyles")) {
            const style = document.createElement("style");
            style.id = "notificationStyles";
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
          }

          document.body.appendChild(notification);

          // Remove notification after 3 seconds
          setTimeout(() => {
            if (notification.parentNode) {
              notification.parentNode.removeChild(notification);
            }
          }, 3000);
        }

        // Payment method selection
        document.querySelectorAll(".payment-option").forEach((option) => {
          option.addEventListener("click", function () {
            document.querySelectorAll(".payment-option").forEach((o) => {
              o.classList.remove("selected");
            });
            this.classList.add("selected");
            this.querySelector("input").checked = true;
          });
        });

        // Initialize cart display
        updateCartDisplay();

        // Auto-focus first input
        document.getElementById("fullName").focus();
      });
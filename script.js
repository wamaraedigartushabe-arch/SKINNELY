
// ==========================================
// NIA SKIN - JAVASCRIPT
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    // ==========================================
    // 1. WELCOME MESSAGE
    // ==========================================

    alert("Welcome to NIA SKIN");


    // ==========================================
    // 2. CATEGORY FILTERS AND PRODUCT SEARCH
    // ==========================================

    const filterButtons = document.querySelectorAll(".filter-btn");
    const productCards = document.querySelectorAll(".product-card");
    const searchInput = document.getElementById("searchInput");

    let selectedCategory = "all";

    // Apply category and search filters together
    function applyProductFilters() {

        let searchText = searchInput
            ? searchInput.value.trim().toLowerCase()
            : "";

        if (searchText === "all products") {
            searchText = "";
        }

        productCards.forEach(function (card) {

            const productInformation = card.textContent.toLowerCase();

            const categoryMatches =
                selectedCategory === "all" ||
                card.dataset.category === selectedCategory;

            const searchMatches =
                productInformation.includes(searchText);

            if (categoryMatches && searchMatches) {
                card.style.display = "";
            } else {
                card.style.display = "none";
            }

        });

    }


    // Category button clicks
    filterButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            selectedCategory = button.dataset.category || "all";

            filterButtons.forEach(function (btn) {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            applyProductFilters();

        });

    });


    // Product search
    if (searchInput) {
        searchInput.addEventListener("input", applyProductFilters);
    }


    // ==========================================
    // 3. PRODUCT SORTING
    // ==========================================

    const sortSelect = document.getElementById("sortSelect");
    const productContainer = document.querySelector(".product-container");

    // Save the original product order
    const originalCards = productContainer
        ? Array.from(productContainer.querySelectorAll(".product-card"))
        : [];

    if (sortSelect && productContainer) {

        sortSelect.addEventListener("change", function () {

            const cards = Array.from(
                productContainer.querySelectorAll(".product-card")
            );

            const sortValue = sortSelect.value;

            cards.sort(function (a, b) {

                // Sort by price: low to high
                if (sortValue === "price-low") {

                    const priceA = Number(
                        a.querySelector(".add-to-cart").dataset.price
                    );

                    const priceB = Number(
                        b.querySelector(".add-to-cart").dataset.price
                    );

                    return priceA - priceB;
                }

                // Sort by price: high to low
                if (sortValue === "price-high") {

                    const priceA = Number(
                        a.querySelector(".add-to-cart").dataset.price
                    );

                    const priceB = Number(
                        b.querySelector(".add-to-cart").dataset.price
                    );

                    return priceB - priceA;
                }

                // Sort by product name: A to Z
                if (sortValue === "name") {

                    const nameA = a.querySelector("h3").textContent.toLowerCase();
                    const nameB = b.querySelector("h3").textContent.toLowerCase();

                    return nameA.localeCompare(nameB);
                }

                // Restore original order
                return originalCards.indexOf(a) -
                       originalCards.indexOf(b);

            });

            // Put sorted products back into the container
            cards.forEach(function (card) {
                productContainer.appendChild(card);
            });

            // Keep category filters and search working
            applyProductFilters();

        });

    }


    // ==========================================
    // 4. PRODUCT DETAILS MODAL
    // ==========================================

    const buttons = document.querySelectorAll(".view-details");

    const modal = document.getElementById("productModal");
    const modalTitle = document.getElementById("modalTitle");
    const modalDescription = document.getElementById("modalDescription");
    const closeButton = document.getElementById("closeModal");

    const products = {
        Cleanser: "Helps in removing dirt and excess oil.",
        Moisturizer: "Helps to keep the skin hydrated.",
        Sunscreen: "Helps to protect skin from UV exposure."
    };

    function closeModal() {

        if (modal) {
            modal.classList.remove("show");
        }

    }

    buttons.forEach(function (button) {

        button.addEventListener("click", function () {

            const productName = button.dataset.product;

            if (!products[productName] || !modal || !modalTitle || !modalDescription) {
                return;
            }

            modalTitle.textContent = productName;
            modalDescription.textContent = products[productName];

            modal.classList.add("show");

        });

    });

    if (closeButton) {
        closeButton.addEventListener("click", closeModal);
    }

    if (modal) {

        modal.addEventListener("click", function (event) {

            if (event.target === modal) {
                closeModal();
            }

        });

    }

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {
            closeModal();
        }

    });


    // ==========================================
    // 5. SHOPPING CART ELEMENTS
    // ==========================================

    const cartButtons = document.querySelectorAll(".add-to-cart");

    const cartCount = document.getElementById("cartCount");
    const cartItems = document.getElementById("cartItems");
    const cartTotal = document.getElementById("cartTotal");

    const clearCartButton = document.getElementById("clearCart");


    // ==========================================
    // 6. CHECKOUT ELEMENTS
    // ==========================================

    const checkoutButton = document.getElementById("checkoutButton");
    const checkoutSection = document.getElementById("checkoutSection");
    const checkoutForm = document.getElementById("checkoutForm");

    const checkoutItems = document.getElementById("checkoutItems");
    const checkoutTotal = document.getElementById("checkoutTotal");


    // ==========================================
    // 7. LOAD AND VALIDATE SAVED CART
    // ==========================================

    let cart = [];

    try {

        const savedCart = JSON.parse(
            localStorage.getItem("niaCart")
        );

        if (Array.isArray(savedCart)) {

            cart = savedCart
                .filter(function (product) {

                    return (
                        product &&
                        typeof product.name === "string" &&
                        Number.isFinite(Number(product.price)) &&
                        Number(product.price) > 0
                    );

                })
                .map(function (product) {

                    return {
                        name: product.name,
                        price: Number(product.price),

                        quantity:
                            Number.isInteger(Number(product.quantity)) &&
                            Number(product.quantity) > 0
                                ? Number(product.quantity)
                                : 1
                    };

                });

        }

    } catch (error) {

        console.error("Could not load saved cart:", error);

        cart = [];

    }    // ==========================================
    // PRODUCT STOCK MANAGEMENT
    // ==========================================

    let inventory = {};

    // Load saved stock from the browser
    try {

        const savedInventory = JSON.parse(
            localStorage.getItem("niaStock")
        );

        if (
            savedInventory &&
            typeof savedInventory === "object" &&
            !Array.isArray(savedInventory)
        ) {
            inventory = savedInventory;
        }

    } catch (error) {

        console.error("Could not load saved stock:", error);

    }


    // Set up stock for each product
    cartButtons.forEach(function(button) {

        const productName = button.dataset.product;
        const originalStock = Number(button.dataset.stock);

        if (
            productName &&
            Number.isInteger(originalStock) &&
            originalStock >= 0
        ) {

            if (
                !Number.isInteger(inventory[productName]) ||
                inventory[productName] < 0 ||
                inventory[productName] > originalStock
            ) {

                inventory[productName] = originalStock;

            }

        }

    });


    // Save stock in browser storage
    function saveInventory() {

        localStorage.setItem("niaStock", JSON.stringify(inventory));

    }


    // Update the stock message and button
    function updateStockDisplays() {

        cartButtons.forEach(function(button) {

            const productName = button.dataset.product;
            const remainingStock = inventory[productName];

            const productCard = button.closest(".product-card");

            const stockMessage = productCard
                ? productCard.querySelector(".stock-status")
                : null;

            if (remainingStock <= 0) {

                if (stockMessage) {
                    stockMessage.textContent = "Out of Stock";
                    stockMessage.classList.remove("in-stock");
                    stockMessage.classList.add("out-of-stock");
                }

                button.disabled = true;
                button.textContent = "Out of Stock";

            } else {

                if (stockMessage) {
                    stockMessage.textContent =
                        "In Stock: " + remainingStock + " left";

                    stockMessage.classList.remove("out-of-stock");
                    stockMessage.classList.add("in-stock");
                }

                button.disabled = false;
                button.textContent = "Add to Cart";

            }

            button.dataset.stock = remainingStock;

        });

    }


    // Show correct stock when the page loads
    saveInventory();
    updateStockDisplays();


    // ==========================================
    // 8. FORMAT TANZANIAN CURRENCY
    // ==========================================

    function formatPrice(amount) {

        return Number(amount).toLocaleString("en-TZ");

    }
 // ==========================================
    // 9. ADD PRODUCTS TO CART WITH STOCK CHECK
    // ==========================================

    cartButtons.forEach(function(button) {

        button.addEventListener("click", function() {

            const productName = button.dataset.product;
            const productPrice = Number(button.dataset.price);

            if (
                !productName ||
                !Number.isFinite(productPrice) ||
                productPrice <= 0
            ) {
                alert("Invalid product information.");
                return;
            }

            const availableStock = inventory[productName];

            if (availableStock <= 0) {
                alert("Sorry! " + productName + " is out of stock.");
                return;
            }

            const existingProduct = cart.find(function(product) {
                return product.name === productName;
            });

            if (existingProduct) {
                existingProduct.quantity++;
            } else {
                cart.push({
                    name: productName,
                    price: productPrice,
                    quantity: 1
                });
            }

            // Reduce available stock
            inventory[productName]--;

            saveInventory();
            updateStockDisplays();
            updateCart();

        });

    });

    


    // ==========================================
    // 10. CLEAR ENTIRE SHOPPING CART
    // ==========================================

        if (clearCartButton) {

        clearCartButton.addEventListener("click", function() {

            // Return cart products to available stock
            cart.forEach(function(product) {

                inventory[product.name] += product.quantity;

            });

            cart = [];

            saveInventory();
            updateStockDisplays();
            updateCart();

        });

    }

    // ==========================================
    // 11. OPEN CHECKOUT
    // ==========================================

    if (checkoutButton) {

        checkoutButton.addEventListener("click", function () {

            if (cart.length === 0) {

                alert("Your shopping cart is empty!");

                return;

            }

            updateCheckoutSummary();

            if (checkoutSection) {

                checkoutSection.classList.add("show");

                checkoutSection.scrollIntoView({
                    behavior: "smooth"
                });

            }

        });

    }


    // ==========================================
    // 12. PROCESS CUSTOMER ORDER
    // ==========================================

    if (checkoutForm) {

        checkoutForm.addEventListener("submit", function (event) {

            event.preventDefault();

            if (cart.length === 0) {

                alert("Your shopping cart is empty!");

                return;

            }

            const customerName =
                document.getElementById("customerName").value.trim();

            const customerPhone =
                document.getElementById("customerPhone").value.trim();

            const customerAddress =
                document.getElementById("customerAddress").value.trim();

            let orderTotal = 0;

            cart.forEach(function (product) {

                orderTotal += product.price * product.quantity;

            });

            alert(

                "Thank you, " + customerName + "!\n\n" +

                "Your order has been received.\n" +

                "Phone: " + customerPhone + "\n" +

                "Delivery Address: " + customerAddress + "\n" +

                "Total: TZS " + formatPrice(orderTotal)

            );

            cart = [];

            updateCart();

            checkoutForm.reset();

            if (checkoutSection) {
                checkoutSection.classList.remove("show");
            }

        });

    }


    // ==========================================
    // 13. UPDATE SHOPPING CART
    // ==========================================

    function updateCart() {

        localStorage.setItem("niaCart", JSON.stringify(cart));

        if (!cartCount || !cartItems || !cartTotal) {
            return;
        }

        let itemCount = 0;
        let total = 0;

        cart.forEach(function (product) {

            itemCount += product.quantity;

            total += product.price * product.quantity;

        });

        cartCount.textContent = itemCount;

        cartTotal.textContent = formatPrice(total);

        cartItems.innerHTML = "";


        // DISPLAY EACH PRODUCT
        cart.forEach(function (product, index) {

            const item = document.createElement("div");

            const productName = document.createElement("span");

            productName.textContent =
                product.name + " - TZS " +
                formatPrice(product.price) +
                " x " + product.quantity;


            // INCREASE QUANTITY
            const increaseButton = document.createElement("button");

            increaseButton.type = "button";
            increaseButton.textContent = "+";

            increaseButton.setAttribute(
                "aria-label",
                "Increase " + product.name + " quantity"
            );

            increaseButton.addEventListener("click", function () {

                product.quantity++;

                updateCart();

            });


            // DECREASE QUANTITY
            const decreaseButton = document.createElement("button");

            decreaseButton.type = "button";
            decreaseButton.textContent = "-";

            decreaseButton.setAttribute(
                "aria-label",
                "Decrease " + product.name + " quantity"
            );

           decreaseButton.addEventListener("click", function() {

    // Return one unit to available stock
    inventory[product.name]++;

    if (product.quantity > 1) {

        product.quantity--;

    } else {

        cart.splice(index, 1);

    }

    saveInventory();
    updateStockDisplays();
    updateCart();

});
        // REMOVE PRODUCT
const removeButton = document.createElement("button");

removeButton.type = "button";
removeButton.textContent = "Remove";

removeButton.addEventListener("click", function () {

    // Return removed products to available stock
    inventory[product.name] += product.quantity;

    // Remove product from cart
    cart.splice(index, 1);

    // Save updated stock
    saveInventory();

    // Refresh stock display
    updateStockDisplays();

    // Refresh shopping cart
    updateCart();

});


 


            // ADD ELEMENTS TO CART
            item.appendChild(productName);
            item.appendChild(increaseButton);
            item.appendChild(decreaseButton);
            item.appendChild(removeButton);

            cartItems.appendChild(item);

        });


        // KEEP CHECKOUT SUMMARY UPDATED
        if (
            checkoutSection &&
            checkoutSection.classList.contains("show")
        ) {

            updateCheckoutSummary();

        }

    }


    // ==========================================
    // 14. UPDATE CHECKOUT SUMMARY
    // ==========================================

    function updateCheckoutSummary() {

        if (!checkoutItems || !checkoutTotal) {
            return;
        }

        checkoutItems.innerHTML = "";

        let total = 0;

        cart.forEach(function (product) {

            const subtotal = product.price * product.quantity;

            total += subtotal;

            const item = document.createElement("p");

            item.textContent =
                product.name + " x " +
                product.quantity + " = TZS " +
                formatPrice(subtotal);

            checkoutItems.appendChild(item);

        });

        checkoutTotal.textContent = formatPrice(total);

    }


    // ==========================================
    // 15. DISPLAY SAVED CART WHEN PAGE LOADS
    // ==========================================

    updateCart();


    // ==========================================
    // 16. NEWSLETTER
    // ==========================================

    const newsletterForm = document.querySelector(".newsletter");

    if (newsletterForm) {

        newsletterForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const emailInput = this.querySelector(
                'input[type="email"]'
            );

            if (!emailInput || !emailInput.value.trim()) {
                return;
            }

            alert(
                "Thank you for joining NIA SKIN, " +
                emailInput.value + "!"
            );

            emailInput.value = "";

        });

    }


    // ==========================================
    // 17. CUSTOMER REVIEWS AND RATINGS
    // ==========================================

    const reviewForm = document.getElementById("reviewForm");
    const reviewsList = document.getElementById("reviewsList");

    // Load saved reviews
    let customerReviews = [];

    try {

        const savedReviews = JSON.parse(
            localStorage.getItem("niaReviews")
        );

        if (Array.isArray(savedReviews)) {
            customerReviews = savedReviews;
        }

    } catch (error) {

        console.error("Could not load reviews:", error);

    }


    // Display customer reviews
    function displayReviews() {

        if (!reviewsList) {
            return;
        }

        // Keep the heading
        reviewsList.innerHTML = "<h3>What Our Customers Say</h3>";

        customerReviews.forEach(function(review) {

            const reviewCard = document.createElement("div");
            reviewCard.classList.add("review-card");

            const customerName = document.createElement("h4");
            customerName.textContent = review.name;

            const productName = document.createElement("p");
            productName.textContent = "Product: " + review.product;

            const stars = document.createElement("p");
            stars.classList.add("review-stars");

            stars.textContent =
                "★".repeat(review.rating) +
                "☆".repeat(5 - review.rating);

            const message = document.createElement("p");
            message.textContent = review.message;

            reviewCard.appendChild(customerName);
            reviewCard.appendChild(productName);
            reviewCard.appendChild(stars);
            reviewCard.appendChild(message);

            reviewsList.appendChild(reviewCard);

        });

    }


    // Submit a customer review
    if (reviewForm) {

        reviewForm.addEventListener("submit", function(event) {

            event.preventDefault();

            const name = document.getElementById("reviewName").value.trim();

            const product = document.getElementById("reviewProduct").value;

            const rating = Number(
                document.getElementById("reviewRating").value
            );

            const message = document.getElementById("reviewMessage").value.trim();

            if (
                !name ||
                !product ||
                !Number.isInteger(rating) ||
                rating < 1 ||
                rating > 5 ||
                !message
            ) {

                alert("Please complete all review fields.");

                return;

            }

            // Create a new review
            const newReview = {
                name: name,
                product: product,
                rating: rating,
                message: message
            };

            // Save review
            customerReviews.push(newReview);

            localStorage.setItem(
                "niaReviews",
                JSON.stringify(customerReviews)
            );

            // Update website
            displayReviews();

            // Clear form
            reviewForm.reset();

            alert("Thank you for reviewing NIA SKIN!");

        });

    }


    // Display saved reviews when page loads
    displayReviews();

    // ==========================================
    // 18. AUTOMATIC PRODUCT RATING SUMMARY
    // ==========================================

    function updateProductRatings() {

        const productNames = [
            "Cleanser",
            "Moisturizer",
            "Sunscreen"
        ];

        productNames.forEach(function(productName) {

            // Find reviews for this product
            const productReviews = customerReviews.filter(
                function(review) {
                    return (
                        review.product === productName &&
                        Number.isInteger(review.rating) &&
                        review.rating >= 1 &&
                        review.rating <= 5
                    );
                }
            );

            // Find the rating display
            const ratingDisplay = document.getElementById(
                "rating-" + productName
            );

            if (!ratingDisplay) {
                return;
            }

            const averageElement = ratingDisplay.querySelector(
                ".average-rating"
            );

            const countElement = ratingDisplay.querySelector(
                ".rating-count"
            );

            // Calculate average rating
            if (productReviews.length === 0) {

                averageElement.textContent = "No ratings yet";

                countElement.textContent = "(0 reviews)";

                return;

            }

            let totalRating = 0;

            productReviews.forEach(function(review) {
                totalRating += review.rating;
            });

            const averageRating =
                totalRating / productReviews.length;

            averageElement.textContent =
                "★ " + averageRating.toFixed(1) + " / 5";

            countElement.textContent =
                "(" + productReviews.length + " reviews)";

        });

    }


    // Display ratings when the page loads
    updateProductRatings();


    // Update ratings whenever a customer submits a review
    if (reviewForm) {

        reviewForm.addEventListener("submit", function() {

            setTimeout(function() {
                updateProductRatings();
            }, 0);

        });

    }
});

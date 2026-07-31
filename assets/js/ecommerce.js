(function () {
  // Cart and DOM elements
  var cartItems = document.getElementById('cart-items');
  var cartMessage = document.getElementById('cart-message');
  var applyCouponBtn = document.getElementById('apply-coupon');
  var couponInput = document.getElementById('coupon-input');

  var summaryCount = document.getElementById('summary-count');
  var summarySubtotal = document.getElementById('summary-subtotal');
  var summaryDiscount = document.getElementById('summary-discount');
  var summaryTotal = document.getElementById('summary-total');

  var checkoutForm = document.getElementById('checkout-form');
  var checkoutMessage = document.getElementById('checkout-message');

  // Product filtering on index page
  var catalogToolbar = document.getElementById('catalog-toolbar');
  var productSearch = document.getElementById('product-search');
  var categoryFilter = document.getElementById('category-filter');
  var priceFilter = document.getElementById('price-filter');
  var sortSelect = document.getElementById('sort-select');
  var catalogMessage = document.getElementById('catalog-message');
  var productGrid = document.getElementById('product-grid');

  // Expected coupon codes
  var VALID_COUPONS = {
    SAVE10: 10,
    SAVE20: 20,
    WELCOME15: 15
  };

  // Cart state
  var cart = [];
  var discountPercent = 0;

  // Load cart from localStorage
  var storedCart = null;
  var storedDiscount = 0;
  try {
    storedCart = JSON.parse(localStorage.getItem('qa-store-cart') || 'null');
    storedDiscount = Number(localStorage.getItem('qa-store-discount') || 0);
  } catch (e) {
    storedCart = null;
  }
  if (storedCart && Array.isArray(storedCart)) {
    cart = storedCart;
  }
  discountPercent = storedDiscount;

  function saveCart() {
    try {
      localStorage.setItem('qa-store-cart', JSON.stringify(cart));
      localStorage.setItem('qa-store-discount', String(discountPercent));
    } catch (e) {
      // localStorage might fail
    }
  }

  function updateSummary() {
    var count = 0;
    var subtotal = 0;

    for (var i = 0; i < cart.length; i++) {
      count += cart[i].qty;
      subtotal += cart[i].price * cart[i].qty;
    }

    var discountAmt = (discountPercent / 100) * subtotal;
    var total = subtotal - discountAmt;

    if (summaryCount) summaryCount.textContent = String(count);
    if (summarySubtotal) summarySubtotal.textContent = '$' + subtotal.toFixed(2);
    if (summaryDiscount) summaryDiscount.textContent = '$' + discountAmt.toFixed(2);
    if (summaryTotal) summaryTotal.textContent = '$' + total.toFixed(2);
  }

    function renderCart() {
    if (!cartItems) return;

    if (cart.length === 0) {
      cartItems.innerHTML = '<p style="color:var(--muted);margin:0">Your cart is empty.</p>';
      if (cartMessage) {
        cartMessage.textContent = 'Tip: Add products from the store page.';
        cartMessage.className = 'message-box';
      }
      updateSummary();
      return;
    }

    var html = '';
    for (var i = 0; i < cart.length; i++) {
      var item = cart[i];
      html += '<div class="cart-item" data-product-id="' + item.id + '">' +
        '<div class="cart-item-header">' +
        '<div class="cart-item-info">' +
        '<div class="cart-item-name">' + item.name + '</div>' +
        '<div class="cart-item-price">$' + item.price.toFixed(2) + ' each</div>' +
        '</div>' +
        '<div class="cart-item-actions">' +
        '<div class="qty-control">' +
        '<button type="button" class="qty-btn" data-qty-update data-qty="-1">−</button>' +
        '<span class="qty-value">' + item.qty + '</span>' +
        '<button type="button" class="qty-btn" data-qty-update data-qty="1">+</button>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '<div class="cart-item-footer">' +
        '<button type="button" class="btn btn-secondary remove-btn" data-remove-item>Remove</button>' +
        '<div class="cart-item-subtotal">Subtotal: $' + (item.price * item.qty).toFixed(2) + '</div>' +
        '</div>' +
        '</div>';
    }

    cartItems.innerHTML = html;
    updateSummary();
  }

  function filterProducts() {
    if (!productGrid) return;

    var term = productSearch ? productSearch.value.toLowerCase().trim() : '';
    var category = categoryFilter ? categoryFilter.value : 'all';
    var maxPrice = priceFilter ? priceFilter.value : 'all';
    var sort = sortSelect ? sortSelect.value : 'featured';

    var cards = Array.from(productGrid.querySelectorAll('.product-card'));

    var filtered = cards.filter(function (card) {
      var name = (card.dataset.name || '').toLowerCase();
      var cat = card.dataset.category || '';
      var price = Number(card.dataset.price || 0);

      var matchesTerm = !term || name.indexOf(term) >= 0;
      var matchesCat = category === 'all' || cat === category.toLowerCase();
      var matchesPrice = maxPrice === 'all' || price <= Number(maxPrice);

      return matchesTerm && matchesCat && matchesPrice;
    });

    if (sort === 'price-low') {
      filtered.sort(function (a, b) {
        return Number(a.dataset.price || 0) - Number(b.dataset.price || 0);
      });
    } else if (sort === 'price-high') {
      filtered.sort(function (a, b) {
        return Number(b.dataset.price || 0) - Number(a.dataset.price || 0);
      });
    } else if (sort === 'rating') {
      filtered.sort(function (a, b) {
        return Number(b.dataset.rating || 0) - Number(a.dataset.rating || 0);
      });
    }

    cards.forEach(function (card) {
      var inFiltered = filtered.indexOf(card) >= 0;
      card.style.display = inFiltered ? '' : 'none';
      if (inFiltered) {
        productGrid.appendChild(card);
      }
    });

    if (catalogMessage) {
      catalogMessage.textContent = 'Showing ' + filtered.length + ' product(s).';
      catalogMessage.className = 'message-box success';
    }
  }

  // Catalog filters on index page
  if (productSearch) productSearch.addEventListener('input', filterProducts);
  if (categoryFilter) categoryFilter.addEventListener('change', filterProducts);
  if (priceFilter) priceFilter.addEventListener('change', filterProducts);
  if (sortSelect) sortSelect.addEventListener('change', filterProducts);

  // Add to cart from product grid
  if (productGrid) {
    productGrid.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-add-to-cart]');
      if (!btn) return;

      var card = btn.closest('.product-card');
      if (!card) return;

      var product = {
        id: card.dataset.productId,
        name: card.dataset.name,
        price: Number(card.dataset.price || 0),
        qty: 1
      };

      var existing = null;
      for (var i = 0; i < cart.length; i++) {
        if (cart[i].id === product.id) {
          existing = cart[i];
          break;
        }
      }

      if (existing) {
        existing.qty += 1;
      } else {
        cart.push(product);
      }

      saveCart();
      renderCart();

      if (catalogMessage) {
        catalogMessage.textContent = 'Added to cart: ' + product.name + ' ($' + product.price.toFixed(2) + ').';
        catalogMessage.className = 'message-box success';
      }
    });
  }

  // Cart page interactions (qty update and remove)
  if (cartItems) {
    cartItems.addEventListener('click', function (e) {
      var updateBtn = e.target.closest('[data-qty-update]');
      var removeBtn = e.target.closest('[data-remove-item]');

      if (updateBtn) {
        var card = updateBtn.closest('.cart-item');
        var id = card ? card.dataset.productId : null;
        var delta = Number(updateBtn.dataset.qty || 0);

        for (var i = 0; i < cart.length; i++) {
          if (cart[i].id === id) {
            cart[i].qty += delta;
            if (cart[i].qty <= 0) {
              cart.splice(i, 1);
            }
            break;
          }
        }

        saveCart();
        renderCart();

        if (cartMessage) {
          cartMessage.textContent = 'Cart updated successfully.';
          cartMessage.className = 'message-box success';
        }
      }

      if (removeBtn) {
        var card = removeBtn.closest('.cart-item');
        var id = card ? card.dataset.productId : null;

        for (var j = 0; j < cart.length; j++) {
          if (cart[j].id === id) {
            cart.splice(j, 1);
            break;
          }
        }

        saveCart();
        renderCart();

        if (cartMessage) {
          cartMessage.textContent = 'Item removed from cart.';
          cartMessage.className = 'message-box success';
        }
      }
    });
  }

  // Coupon code
  if (applyCouponBtn) {
    applyCouponBtn.addEventListener('click', function () {
      var code = couponInput ? couponInput.value.trim().toUpperCase() : '';

      if (!code) {
        if (cartMessage) {
          cartMessage.textContent = 'Enter a coupon code. Valid codes: SAVE10, SAVE20, WELCOME15.';
          cartMessage.className = 'message-box error';
        }
        return;
      }

      if (VALID_COUPONS.hasOwnProperty(code)) {
        discountPercent = VALID_COUPONS[code];
        saveCart();
        updateSummary();

        if (cartMessage) {
          cartMessage.textContent = 'Coupon applied: ' + code + ' (' + discountPercent + '% off).';
          cartMessage.className = 'message-box success';
        }
      } else {
        discountPercent = 0;
        saveCart();
        updateSummary();

        if (cartMessage) {
          cartMessage.textContent = 'Invalid coupon. Valid codes: SAVE10, SAVE20, WELCOME15.';
          cartMessage.className = 'message-box error';
        }
      }
    });
  }

  // Checkout form
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = document.getElementById('checkout-name');
      var email = document.getElementById('checkout-email');
      var address = document.getElementById('checkout-address');
      var zip = document.getElementById('checkout-zip');
      var country = document.getElementById('checkout-country');
      var payment = document.getElementById('payment-method');

      var nameVal = name ? name.value.trim() : '';
      var emailVal = email ? email.value.trim() : '';
      var addressVal = address ? address.value.trim() : '';
      var zipVal = zip ? zip.value.trim() : '';
      var countryVal = country ? country.value : '';
      var paymentVal = payment ? payment.value : '';

      if (cart.length === 0) {
        if (checkoutMessage) {
          checkoutMessage.textContent = 'Your cart is empty.';
          checkoutMessage.className = 'message-box error';
        }
        return;
      }

      if (!nameVal || !emailVal || !addressVal || !zipVal || !countryVal || !paymentVal) {
        if (checkoutMessage) {
          checkoutMessage.textContent = 'Please fill all fields.';
          checkoutMessage.className = 'message-box error';
        }
        return;
      }

      if (checkoutMessage) {
        checkoutMessage.textContent = 'Order placed successfully!';
        checkoutMessage.className = 'message-box success';
      }

      cart = [];
      discountPercent = 0;
      saveCart();
      renderCart();
      updateSummary();
      checkoutForm.reset();
    });
  }

  // Initial render
  renderCart();
  if (productGrid) filterProducts();
})();
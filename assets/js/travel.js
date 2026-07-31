(function () {
  const searchForm = document.getElementById('booking-search-form');
  const destinationInput = document.getElementById('destination-search');
  const checkinInput = document.getElementById('checkin-date');
  const checkoutInput = document.getElementById('checkout-date');
  const guestSelect = document.getElementById('guest-count');
  const roomSelect = document.getElementById('room-count');
  const propertyRow = document.getElementById('property-filter-row');
  const hotelGrid = document.getElementById('hotel-grid');
  const travelMsg = document.getElementById('travel-message');

  const bookingMsg = document.getElementById('booking-message');
  const selectedStayEl = document.getElementById('selected-stay');
  const selectedNightsEl = document.getElementById('selected-nights');
  const selectedGuestsEl = document.getElementById('selected-guests');
  const selectedRoomsEl = document.getElementById('selected-rooms');
  const roomPriceEl = document.getElementById('room-price');
  const addonsPriceEl = document.getElementById('addons-price');
  const bookingTotalEl = document.getElementById('booking-total');

  const addonBreakfast = document.getElementById('addon-breakfast');
  const addonPickup = document.getElementById('addon-pickup');

  const reservationForm = document.getElementById('reservation-form');
  const reservationMsg = document.getElementById('reservation-message');

  // Load selected hotel from localStorage
  var selectedHotelData = null;
  try {
    var stored = localStorage.getItem('qa-travel-hotel');
    if (stored) {
      selectedHotelData = JSON.parse(stored);
    }
  } catch (e) {
    selectedHotelData = null;
  }

  function updateSummary() {
    if (!selectedStayEl) return;

    if (!selectedHotelData) {
      selectedStayEl.textContent = 'None';
      if (selectedNightsEl) selectedNightsEl.textContent = '3';
      if (selectedGuestsEl) selectedGuestsEl.textContent = guestSelect ? guestSelect.value : '2';
      if (selectedRoomsEl) selectedRoomsEl.textContent = roomSelect ? roomSelect.value : '1';
      if (roomPriceEl) roomPriceEl.textContent = '₹0';
      if (addonsPriceEl) addonsPriceEl.textContent = '₹0';
      if (bookingTotalEl) bookingTotalEl.textContent = '₹0';
      return;
    }

    // Calculate nights
    var nights = 3;
    if (checkinInput && checkoutInput) {
      try {
        var checkin = new Date(checkinInput.value);
        var checkout = new Date(checkoutInput.value);
        if (checkin && checkout && checkout > checkin) {
          var diffTime = checkout.getTime() - checkin.getTime();
          nights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        }
      } catch (e) {
        nights = 3;
      }
    }

    var pricePerNight = Number(selectedHotelData.price || 0);
    var roomTotal = nights * pricePerNight;

    var addons = 0;
    if (addonBreakfast && addonBreakfast.checked) {
      addons += Number(addonBreakfast.dataset.addonPrice || 0) * nights;
    }
    if (addonPickup && addonPickup.checked) {
      addons += Number(addonPickup.dataset.addonPrice || 0);
    }

    var total = roomTotal + addons;

    selectedStayEl.textContent = selectedHotelData.name || 'Selected Hotel';
    if (selectedNightsEl) selectedNightsEl.textContent = String(nights);
    if (selectedGuestsEl) selectedGuestsEl.textContent = guestSelect ? guestSelect.value : '2';
    if (selectedRoomsEl) selectedRoomsEl.textContent = roomSelect ? roomSelect.value : '1';
    if (roomPriceEl) roomPriceEl.textContent = '₹' + roomTotal;
    if (addonsPriceEl) addonsPriceEl.textContent = '₹' + addons;
    if (bookingTotalEl) bookingTotalEl.textContent = '₹' + total;

    if (bookingMsg) {
      bookingMsg.textContent = 'Selected property loaded. Review summary and complete reservation.';
      bookingMsg.className = 'message-box success';
    }
  }

  function filterHotels() {
    if (!hotelGrid) return;
    var term = (destinationInput ? destinationInput.value || '' : '').toLowerCase().trim();
    var propFilter = 'all';
    if (propertyRow) {
      var activeChip = propertyRow.querySelector('.filter-chip.active');
      if (activeChip) {
        propFilter = activeChip.dataset.propertyFilter || 'all';
      }
    }

    var cards = hotelGrid.querySelectorAll('.hotel-card');
    var visible = 0;

    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var name = (card.dataset.name || '').toLowerCase();
      var city = (card.dataset.city || '').toLowerCase();
      var property = card.dataset.property || '';

      var matchesTerm = !term || name.indexOf(term) >= 0 || city.indexOf(term) >= 0;
      var matchesProp = propFilter === 'all' || property === propFilter;

      var show = matchesTerm && matchesProp;
      card.style.display = show ? '' : 'none';
      if (show) visible++;
    }

    if (travelMsg) {
      travelMsg.textContent = 'Search updated: ' + visible + ' property(ies) visible.';
      travelMsg.className = 'message-box';
    }
  }

  // Search & filters
  if (destinationInput) {
    destinationInput.addEventListener('input', filterHotels);
  }
  if (checkinInput) {
    checkinInput.addEventListener('change', updateSummary);
  }
  if (checkoutInput) {
    checkoutInput.addEventListener('change', updateSummary);
  }
  if (guestSelect) {
    guestSelect.addEventListener('change', updateSummary);
  }
  if (roomSelect) {
    roomSelect.addEventListener('change', updateSummary);
  }

  if (propertyRow) {
    propertyRow.addEventListener('click', function(e) {
      var chip = e.target.closest('[data-property-filter]');
      if (!chip) return;
      var chips = propertyRow.querySelectorAll('.filter-chip');
      for (var i = 0; i < chips.length; i++) {
        chips[i].classList.remove('active');
      }
      chip.classList.add('active');
      filterHotels();
    });
  }

  // Select room on search page
  if (hotelGrid) {
    hotelGrid.addEventListener('click', function(e) {
      var btn = e.target.closest('[data-select-room]');
      if (!btn) return;
      
      var card = btn.closest('.hotel-card');
      if (!card) return;

      selectedHotelData = {
        id: card.dataset.hotelId,
        name: card.dataset.name,
        city: card.dataset.city,
        price: card.dataset.price,
        property: card.dataset.property
      };
      
      try {
        localStorage.setItem('qa-travel-hotel', JSON.stringify(selectedHotelData));
      } catch (e) {
        // localStorage might fail in some contexts
      }

      updateSummary();

      if (travelMsg) {
        travelMsg.textContent = 'Selected: ' + (card.dataset.name || 'Hotel') + '. Go to "My Booking" to complete reservation.';
        travelMsg.className = 'message-box success';
      }
    });
  }

  // Add-ons
  if (addonBreakfast) {
    addonBreakfast.addEventListener('change', updateSummary);
  }
  if (addonPickup) {
    addonPickup.addEventListener('change', updateSummary);
  }

  // Reservation form
  if (reservationForm) {
    reservationForm.addEventListener('submit', function(e) {
      e.preventDefault();
      var name = document.getElementById('guest-name');
      var email = document.getElementById('guest-email');
      var phone = document.getElementById('guest-phone');
      var payment = document.getElementById('payment-method');

      var nameVal = name ? name.value.trim() : '';
      var emailVal = email ? email.value.trim() : '';
      var phoneVal = phone ? phone.value.trim() : '';
      var paymentVal = payment ? payment.value : '';

      if (!selectedHotelData) {
        if (reservationMsg) {
          reservationMsg.textContent = 'Please select a hotel room before confirming booking.';
          reservationMsg.className = 'message-box error';
        }
        return;
      }

      if (!nameVal || !emailVal || !phoneVal || !paymentVal) {
        if (reservationMsg) {
          reservationMsg.textContent = 'Please fill all reservation fields.';
          reservationMsg.className = 'message-box error';
        }
        return;
      }

      if (reservationMsg) {
        reservationMsg.textContent = 'Booking confirmed. A confirmation email has been sent to your address.';
        reservationMsg.className = 'message-box success';
      }

      selectedHotelData = null;
      try {
        localStorage.removeItem('qa-travel-hotel');
      } catch (e) {}
      
      updateSummary();
      reservationForm.reset();
    });
  }

  // Initial state
  updateSummary();
  if (hotelGrid) filterHotels();
})();
// Adjust body padding so fixed header doesn't overlap content (desktop + mobile) [web:39][web:33]
 function adjustHeaderPadding() {
  const header = document.querySelector('#gsHeader');
  const main = document.querySelector('main');
  if (header && main) {
    const headerHeight = header.offsetHeight;
    main.style.marginTop = headerHeight + 'px';
  }
}

// Run on load and on resize
window.addEventListener('load', adjustHeaderPadding);
window.addEventListener('resize', adjustHeaderPadding);

    let currentBooking = null;
    let isLoggedIn = false;

    const rooms = [
      {
        id: 1,
        type: 'Deluxe King',
        pricePerNight: 6000,
        features: ['King Bed', 'City View', 'WiFi', 'Breakfast'],
        image: './images/suite-hotels.jpg',
        availability: 8,
        totalPrice: 24000
      },
      {
        id: 2,
        type: 'Premium Suite',
        pricePerNight: 8500,
        features: ['King Bed', 'Ocean View', 'Jacuzzi', 'Breakfast', 'Airport Transfer'],
        image: './images/room2.jpg',
        availability: 5,
        totalPrice: 34000
      },
      {
        id: 3,
        type: 'Family Room',
        pricePerNight: 4500,
        features: ['2 Queen Beds', 'City View', 'WiFi', 'Breakfast'],
        image: './images/room3.jpeg',
        availability: 12,
        totalPrice: 18000
      },
      {
        id: 4,
        type: 'Executive Suite',
        pricePerNight: 12000,
        features: ['King Bed', 'Private Balcony', 'Living Room', 'Butler Service'],
        image: './images/room4.png',
        availability: 3,
        totalPrice: 48000
      },
      {
    id: 5,
    type: 'Deluxe King',
    pricePerNight: 3500,
    features: ['2 Twin Beds', 'Mountain View', 'WiFi', 'Coffee Maker'],
    image: './images/room5.jpg',
    availability: 15,
    totalPrice: 14000
  },
  {
    id: 6,
    type: 'Premium Suite',
    pricePerNight: 25000,
    features: ['Grand Master Bedroom', 'Private Pool', 'Kitchenette', 'Panoramic View', 'Concierge'],
    image: './images/room1.jpeg',
    availability: 1,
    totalPrice: 100000
  },
  {
    id: 7,
    type: 'Family Room',
    pricePerNight: 7200,
    features: ['Queen Bed', 'Workspace', 'Mini Bar', 'Daily Newspaper'],
    image: './images/room6.jpeg',
    availability: 6,
    totalPrice: 28800
  },
  {
    id: 8,
    type: 'Family Room',
    pricePerNight: 4800,
    features: ['Queen Bed', 'Roll-in Shower', 'Handrails', 'Lowered Counters'],
    image: './images/room7.jpg',
    availability: 4,
    totalPrice: 19200
  },
  {
    id: 9,
    type: 'Executive Suite',
    pricePerNight: 15500,
    features: ['King Bed', 'Private Garden', 'Outdoor Rain Shower', 'Sun Deck'],
    image: './images/room8.jpeg',
    availability: 2,
    totalPrice: 62000
  },
  {
    id: 10,
    type: 'Deluxe King',
    pricePerNight: 5500,
    features: ['Full Bed', 'High-speed LAN', 'Ergonomic Chair', 'Smart TV'],
    image: './images/room9.png',
    availability: 10,
    totalPrice: 22000
  },
 
  {
    id: 11,
    type: 'Oceanfront Cabana',
    pricePerNight: 18000,
    features: ['King Bed', 'Ocean View', 'Private Hammock', 'Beach Access'],
    image: './images/room10.jpg',
    availability: 3,
    totalPrice: 72000
  },
  {
    id: 12,
    type: 'Cosy Single',
    pricePerNight: 2500,
    features: ['Single Bed', 'City View', 'WiFi', 'Workspace'],
    image: './images/room11.jpg',
    availability: 15,
    totalPrice: 10000
  }

    ];

    // Helpers
    function scrollToSection(section) {
      const header = document.getElementById('gsHeader');
      const offset = header ? header.offsetHeight + 10 : 10;
      window.scrollTo({ top: section.offsetTop - offset, behavior: 'smooth' });
    }

    // Navigation between sections
    function showSection(sectionId) {
      document.querySelectorAll('.section').forEach(s => s.classList.add('hidden'));
      const section = document.getElementById(sectionId);
      if (section) {
        section.classList.remove('hidden');
        scrollToSection(section);
      }
      updateStepIndicator(sectionId);
    }

    function updateStepIndicator(section) {
      const steps = [
        'search-section',
        'rooms-section',
        'guest-section',
        'login-section',
        'payment-section',
        'confirmation-section'
      ];
      const stepIndex = steps.indexOf(section);
      const stepEls = document.querySelectorAll('.step');
      stepEls.forEach((step, i) => {
        step.classList.toggle('active', i <= stepIndex && stepIndex !== -1);
      });
    }

    // Search + filters
    document.getElementById('searchForm').addEventListener('submit', (e) => {
      e.preventDefault();
      showRooms();
    });

    function matchFilters(room) {
      const maxPrice = document.getElementById('filterPrice').value;
      const roomTypeFilter = document.getElementById('filterRoomType').value;
      const amenityFilter = document.getElementById('filterAmenity').value;

      if (maxPrice && room.pricePerNight > Number(maxPrice)) return false;

      if (roomTypeFilter) {
        const t = room.type.toLowerCase();
        if (roomTypeFilter === 'Deluxe' && !t.includes('deluxe')) return false;
        if (roomTypeFilter === 'Suite' && !t.includes('suite')) return false;
        if (roomTypeFilter === 'Family' && !t.includes('family')) return false;
      }

      if (amenityFilter && !room.features.some(f => f.toLowerCase().includes(amenityFilter.toLowerCase()))) {
        return false;
      }

      return true;
    }

    function showRooms() {
      const results = document.getElementById('roomResults');
      const filteredRooms = rooms.filter(matchFilters);

      const filtersSummary = [];
      const maxPrice = document.getElementById('filterPrice').value;
      const roomTypeFilter = document.getElementById('filterRoomType').value;
      const amenityFilter = document.getElementById('filterAmenity').value;

      if (maxPrice) filtersSummary.push('≤ ₹' + Number(maxPrice).toLocaleString() + '/night');
      if (roomTypeFilter) filtersSummary.push(roomTypeFilter + ' rooms');
      if (amenityFilter) filtersSummary.push('with ' + amenityFilter);

      document.getElementById('roomFilterSummary').textContent =
        filtersSummary.length ? 'Applied filters: ' + filtersSummary.join(' • ') : 'No filters applied';

      if (!filteredRooms.length) {
        results.innerHTML = '<div style="color: var(--text-muted);">No rooms match the selected filters. Try changing filter options.</div>';
      } else {
        results.innerHTML = filteredRooms.map(room => `
          <article class="room-card" data-room-id="${room.id}" data-qa="card-room"
                   onclick="selectRoom(${room.id}, event)">
            <img src="${room.image}" alt="${room.type}" data-qa="room-image">
            <div class="room-card-body">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <h3 class="h6 mb-0" data-qa="room-type">${room.type}</h3>
                <span class="badge text-bg-dark" data-qa="room-price-per-night">₹${room.pricePerNight.toLocaleString()}/night</span>
              </div>
              <div style="color: var(--text-muted); margin-bottom: 10px;" data-qa="room-meta">
                ${room.features.length} amenities • ${room.availability} rooms available
              </div>
              <div class="room-features mb-2" style="display:flex;flex-wrap:wrap;gap:6px;" data-qa="room-features">
                ${room.features.map(feat => `<span class="feature badge text-bg-dark">${feat}</span>`).join('')}
              </div>
              <div style="margin-top: 4px; font-size: 15px; color: black;" data-qa="room-total">
                Total: ₹${room.totalPrice.toLocaleString()} (4 nights)
              </div>
            </div>
          </article>
        `).join('');
      }

      showSection('rooms-section');
    }

    function selectRoom(id, ev) {
      const card = ev.currentTarget;
      currentBooking = {
        ...rooms.find(r => r.id === id),
        checkin: document.getElementById('checkin').value,
        checkout: document.getElementById('checkout').value
      };
      document.querySelectorAll('.room-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      setTimeout(() => showSection('guest-section'), 300);
    }

    // Guest details
    document.getElementById('guestForm').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!currentBooking) {
        alert('Please select a room first.');
        showSection('rooms-section');
        return;
      }

      currentBooking.guest = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        address: document.getElementById('address').value
      };

      showSection('login-section');
    });

    // Login
    document.getElementById('loginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const loginEmail = document.getElementById('loginEmail').value;
      const loginPassword = document.getElementById('loginPassword').value;

      if (!loginEmail || !loginPassword) {
        alert('Enter email and password to login.');
        return;
      }

      isLoggedIn = true;
      sessionStorage.setItem('gsLoggedIn', 'true');
      sessionStorage.setItem('gsLoginEmail', loginEmail);

      if (currentBooking) {
        document.getElementById('summaryRoom').textContent = currentBooking.type;
        document.getElementById('summaryCheckin').textContent = new Date(currentBooking.checkin).toLocaleDateString();
        document.getElementById('summaryCheckout').textContent = new Date(currentBooking.checkout).toLocaleDateString();
        document.getElementById('summaryGuests').textContent = document.getElementById('guests').value;
        document.getElementById('totalAmount').textContent = `₹${currentBooking.totalPrice.toLocaleString()}`;
        document.getElementById('payAmount').textContent = currentBooking.totalPrice.toLocaleString();
      }

      document.getElementById('loginWarning').classList.add('d-none');
      showSection('payment-section');
    });

    // Registration modal (demo)
    document.getElementById('registerForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('registerName').value;
      const email = document.getElementById('registerEmail').value;
      const pwd = document.getElementById('registerPassword').value;
      if (!name || !email || !pwd) {
        alert('Fill all registration fields.');
        return;
      }
      // For QA only: store in session to assert against in tests
      sessionStorage.setItem('gsRegisteredUser', JSON.stringify({ name, email }));
      alert('Test user registered (client-side only). You can now login with the same email.');
      const modalEl = document.getElementById('registerModal');
      const modal = bootstrap.Modal.getInstance(modalEl);
      modal.hide();
    });

    // Restore login state
    if (sessionStorage.getItem('gsLoggedIn') === 'true') {
      isLoggedIn = true;
    }

    // Payment
    document.getElementById('paymentForm').addEventListener('submit', (e) => {
      e.preventDefault();

      if (!isLoggedIn) {
        const warning = document.getElementById('loginWarning');
        warning.classList.remove('d-none');
        warning.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      const card = document.getElementById('cardNumber').value.replace(/\s/g, '');
      if (card.length !== 16 || !/^\d+$/.test(card)) {
        alert('Invalid card number (use any 16-digit number)');
        return;
      }

      currentBooking.bookingId = 'GSH' + Math.floor(Math.random() * 900000) + 100000;
      currentBooking.bookingDate = new Date().toLocaleString();
      currentBooking.status = 'Confirmed';

      let bookings = JSON.parse(localStorage.getItem('hotelBookings') || '[]');
      bookings.push(currentBooking);
      localStorage.setItem('hotelBookings', JSON.stringify(bookings));

      showConfirmation();
    });

    function showConfirmation() {
      document.getElementById('confirmationDetails').innerHTML = `
        <div style="font-size: 24px; margin-bottom: 24px;"><strong>Booking ID: ${currentBooking.bookingId}</strong></div>
        <p style="font-size: 20px;"><strong>${currentBooking.guest.firstName} ${currentBooking.guest.lastName}</strong></p>
        <p>${currentBooking.type} | GoldenStay Grand, Chennai</p>
        <p>${new Date(currentBooking.checkin).toLocaleDateString()} - ${new Date(currentBooking.checkout).toLocaleDateString()}</p>
        <p>Total: ₹${currentBooking.totalPrice.toLocaleString()}</p>
        <p style="font-size: 14px; color: var(--text-muted);">Check-in after 2 PM | Confirmation sent to ${currentBooking.guest.email}</p>
      `;
      showSection('confirmation-section');
    }

    // Manage bookings
    function printBooking() {
      window.print();
    }

    function searchBooking() {
      const query = document.getElementById('bookingIdSearch').value.toLowerCase();
      const bookings = JSON.parse(localStorage.getItem('hotelBookings') || '[]');
      const matched = bookings.filter(b =>
        b.bookingId.toLowerCase().includes(query) || b.guest.email.toLowerCase().includes(query)
      );

      const tbody = document.querySelector('#bookingTable tbody');
      if (matched.length) {
        tbody.innerHTML = matched.map(booking => `
          <tr data-qa="row-booking">
            <td data-qa="cell-booking-id">${booking.bookingId}</td>
            <td>GoldenStay Grand</td>
            <td>${booking.type}</td>
            <td>${new Date(booking.checkin).toLocaleDateString()} - ${new Date(booking.checkout).toLocaleDateString()}</td>
            <td>₹${booking.totalPrice.toLocaleString()}</td>
            <td><span style="color: #22c55e; font-weight: 700;">${booking.status}</span></td>
            <td><button class="btn btn-danger btn-sm" onclick="cancelBooking('${booking.bookingId}')" data-qa="btn-cancel-booking">Cancel</button></td>
          </tr>
        `).join('');
      } else {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: black; padding: 30px;">No bookings found</td></tr>';
      }
    }

    function cancelBooking(bookingId) {
      let bookings = JSON.parse(localStorage.getItem('hotelBookings') || '[]');
      bookings = bookings.filter(b => b.bookingId !== bookingId);
      localStorage.setItem('hotelBookings', JSON.stringify(bookings));
      alert('Booking cancelled successfully!');
      searchBooking();
    }

    // Card formatting
    document.getElementById('cardNumber').addEventListener('input', (e) => {
      let value = e.target.value.replace(/\s/g, '').replace(/[^0-9]/gi, '').substr(0, 16);
      let formatted = value.match(/.{1,4}/g)?.join(' ') || value;
      e.target.value = formatted;
    });

    document.getElementById('expiry').addEventListener('input', (e) => {
      let value = e.target.value.replace(/\D/g, '').substr(0, 4);
      if (value.length >= 2) value = value.substring(0,2) + '/' + value.substring(2);
      e.target.value = value;
    });

    // Expose functions for inline handlers
    window.showSection = showSection;
    window.searchBooking = searchBooking;
    window.cancelBooking = cancelBooking;
    window.selectRoom = selectRoom;
    window.printBooking = printBooking;
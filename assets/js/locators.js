(function () {
  // Basic Locators section
  const loginBtn = document.getElementById('login-btn');
  const loginMsg = document.getElementById('login-msg');
  const forgotLink = document.getElementById('forgot-link');
  const signupBtn = document.getElementById('signup-btn');
  const resetBtn = document.getElementById('reset-btn');
  const linkMsg = document.getElementById('link-msg');

  if (loginBtn) {
    loginBtn.addEventListener('click', function() {
      var usernameInput = document.getElementById('username');
      var passwordInput = document.getElementById('password');
      var emailInput = document.getElementById('email');
      
      var username = usernameInput ? usernameInput.value.trim() : '';
      var password = passwordInput ? passwordInput.value.trim() : '';
      var email = emailInput ? emailInput.value.trim() : '';

      if (!username || !password) {
        loginMsg.textContent = 'Please enter both username and password.';
        loginMsg.className = 'message-box error';
        return;
      }

      loginMsg.textContent = 'Login attempted with username: ' + username + ', email: ' + (email || 'N/A');
      loginMsg.className = 'message-box success';
    });
  }

  if (forgotLink) {
    forgotLink.addEventListener('click', function(e) {
      e.preventDefault();
      if (linkMsg) {
        linkMsg.textContent = 'Forgot Password link clicked.';
        linkMsg.className = 'message-box';
      }
    });
  }

  if (signupBtn) {
    signupBtn.addEventListener('click', function() {
      if (linkMsg) {
        linkMsg.textContent = 'Sign Up button clicked.';
        linkMsg.className = 'message-box success';
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', function() {
      var usernameInput = document.getElementById('username');
      var passwordInput = document.getElementById('password');
      var emailInput = document.getElementById('email');
      
      if (usernameInput) usernameInput.value = '';
      if (passwordInput) passwordInput.value = '';
      if (emailInput) emailInput.value = '';
      
      if (linkMsg) {
        linkMsg.textContent = 'Reset button clicked. Form cleared.';
        linkMsg.className = 'message-box';
      }
    });
  }

  // Repeated Cards section
  var userMsg = document.getElementById('user-msg');
  var editButtons = document.querySelectorAll('[data-edit-user]');
  var deleteButtons = document.querySelectorAll('[data-delete-user]');

  for (var i = 0; i < editButtons.length; i++) {
    editButtons[i].addEventListener('click', function() {
      var card = this.closest('.product-card');
      var nameEl = card ? card.querySelector('h3') : null;
      var name = nameEl ? nameEl.textContent : 'User';
      if (userMsg) {
        userMsg.textContent = 'Edit clicked for: ' + name;
        userMsg.className = 'message-box success';
      }
    });
  }

  for (var j = 0; j < deleteButtons.length; j++) {
    deleteButtons[j].addEventListener('click', function() {
      var card = this.closest('.product-card');
      var nameEl = card ? card.querySelector('h3') : null;
      var name = nameEl ? nameEl.textContent : 'User';
      if (userMsg) {
        userMsg.textContent = 'Delete clicked for: ' + name;
        userMsg.className = 'message-box error';
      }
    });
  }

  // Dynamic Table Rows section
  var addOrderRowBtn = document.getElementById('add-order-row');
  var tableMsg = document.getElementById('table-msg');
  var tableBody = document.getElementById('dynamic-table-body');

  if (addOrderRowBtn && tableBody) {
    addOrderRowBtn.addEventListener('click', function() {
      var rowCount = tableBody.querySelectorAll('tr').length + 1;
      var statuses = ['Completed', 'Pending', 'Cancelled'];
      var customers = ['Diana', 'Eve', 'Frank', 'Grace'];
      var randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
      var randomCustomer = customers[Math.floor(Math.random() * customers.length)];

      var newRow = document.createElement('tr');
      newRow.setAttribute('data-order-row', String(rowCount));
      newRow.innerHTML = '<td>ORD-00' + rowCount + '</td><td>' + randomCustomer + '</td><td class="status-cell">' + randomStatus + '</td>';
      tableBody.appendChild(newRow);

      if (tableMsg) {
        tableMsg.textContent = 'Row added: ORD-00' + rowCount + ', ' + randomCustomer + ', ' + randomStatus;
        tableMsg.className = 'message-box success';
      }
    });
  }

  // Delayed Elements section
  var loadDelayedBtn = document.getElementById('load-delayed');
  var delayedContent = document.getElementById('delayed-content');

  if (loadDelayedBtn && delayedContent) {
    loadDelayedBtn.addEventListener('click', function() {
      delayedContent.textContent = 'Loading...';
      delayedContent.className = 'message-box';

      setTimeout(function() {
        delayedContent.textContent = 'Content loaded after 2 seconds. Practice explicit waits here.';
        delayedContent.className = 'message-box success';
      }, 2000);
    });
  }
})();
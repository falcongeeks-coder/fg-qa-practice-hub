(function () {
  // Bank account balances (stored in memory and localStorage)
  var balances = {
    savings: 10000,
    current: 5000,
    salary: 8000
  };

  // Load balances from localStorage
  try {
    var stored = localStorage.getItem('qa-bank-balances');
    if (stored) {
      var parsed = JSON.parse(stored);
      if (parsed && typeof parsed === 'object') {
        balances = parsed;
      }
    }
  } catch (e) {
    // localStorage might fail
  }

  function saveBalances() {
    try {
      localStorage.setItem('qa-bank-balances', JSON.stringify(balances));
    } catch (e) {
      // localStorage might fail
    }
  }

  function formatBalance(amount) {
    return '₹' + Number(amount).toLocaleString('en-IN');
  }

  function updateBalanceDisplay() {
    var savingsEl = document.getElementById('balance-savings');
    var currentEl = document.getElementById('balance-current');
    var salaryEl = document.getElementById('balance-salary');

    if (savingsEl) savingsEl.textContent = formatBalance(balances.savings);
    if (currentEl) currentEl.textContent = formatBalance(balances.current);
    if (salaryEl) salaryEl.textContent = formatBalance(balances.salary);

    var fromSavings = document.getElementById('from-savings');
    var fromCurrent = document.getElementById('from-current');
    var fromSalary = document.getElementById('from-salary');

    if (fromSavings) fromSavings.textContent = Number(balances.savings).toLocaleString('en-IN');
    if (fromCurrent) fromCurrent.textContent = Number(balances.current).toLocaleString('en-IN');
    if (fromSalary) fromSalary.textContent = Number(balances.salary).toLocaleString('en-IN');
  }

  // Login form
  const loginForm = document.getElementById('bank-login-form');
  const loginMessage = document.getElementById('login-message');

  const EXPECTED_USERNAME = 'qauser';
  const EXPECTED_PASSWORD = 'test123';

  if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var usernameInput = document.getElementById('username');
      var passwordInput = document.getElementById('password');

      var username = usernameInput ? usernameInput.value.trim() : '';
      var password = passwordInput ? passwordInput.value.trim() : '';

      if (!username || !password) {
        loginMessage.textContent = 'Please enter both username and password.';
        loginMessage.className = 'message-box error';
        return;
      }

      if (username === EXPECTED_USERNAME && password === EXPECTED_PASSWORD) {
        loginMessage.textContent = 'Login successful! Redirecting to dashboard...';
        loginMessage.className = 'message-box success';

        setTimeout(function () {
          window.location.href = 'dashboard.html';
        }, 1000);
      } else {
        loginMessage.textContent = 'Invalid credentials. Expected: username="qauser", password="test123"';
        loginMessage.className = 'message-box error';
      }
    });
  }

  // Dashboard navigation
  const sidebarNav = document.querySelector('.sidebar-nav');
  const sections = {
    dashboard: document.getElementById('section-dashboard'),
    transfer: document.getElementById('section-transfer'),
    statements: document.getElementById('section-statements'),
    settings: document.getElementById('section-settings')
  };

  if (sidebarNav) {
    sidebarNav.addEventListener('click', function (e) {
      var link = e.target.closest('[data-section]');
      if (!link) return;

      e.preventDefault();

      var sectionName = link.dataset.section;

      // Update active state
      var links = sidebarNav.querySelectorAll('[data-section]');
      for (var i = 0; i < links.length; i++) {
        links[i].classList.remove('active');
      }
      link.classList.add('active');

      // Show/hide sections
      for (var key in sections) {
        if (sections[key]) {
          sections[key].style.display = (key === sectionName) ? '' : 'none';
        }
      }
    });
  }

  // Quick action buttons
  const quickActions = document.querySelectorAll('[data-action]');
  quickActions.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var action = btn.dataset.action;
      if (sections[action]) {
        // Update sidebar active state
        var links = sidebarNav ? sidebarNav.querySelectorAll('[data-section]') : [];
        for (var i = 0; i < links.length; i++) {
          links[i].classList.remove('active');
          if (links[i].dataset.section === action) {
            links[i].classList.add('active');
          }
        }

        // Show section
        for (var key in sections) {
          if (sections[key]) {
            sections[key].style.display = (key === action) ? '' : 'none';
          }
        }
      }
    });
  });

  // Back to dashboard buttons
  const backButtons = document.querySelectorAll('[data-back-to-dashboard]');
  backButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (sections.dashboard) {
        // Update sidebar active state
        var links = sidebarNav ? sidebarNav.querySelectorAll('[data-section]') : [];
        for (var i = 0; i < links.length; i++) {
          links[i].classList.remove('active');
          if (links[i].dataset.section === 'dashboard') {
            links[i].classList.add('active');
          }
        }

        sections.dashboard.style.display = '';
        sections.transfer.style.display = 'none';
        sections.statements.style.display = 'none';
        sections.settings.style.display = 'none';
      }
    });
  });

  // Transfer form
  const transferForm = document.getElementById('bank-transfer-form');
  const transferMessage = document.getElementById('bank-transfer-message');

  if (transferForm) {
    transferForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var fromAccount = document.getElementById('from-account');
      var toAccount = document.getElementById('to-account');
      var amountInput = document.getElementById('transfer-amount');
      var reasonInput = document.getElementById('transfer-reason');

      var fromVal = fromAccount ? fromAccount.value : '';
      var toVal = toAccount ? toAccount.value : '';
      var amount = amountInput ? amountInput.value.trim() : '';
      var reason = reasonInput ? reasonInput.value.trim() : '';

      if (!fromVal || !toVal || !amount) {
        transferMessage.textContent = 'Please fill all required fields (accounts and amount).';
        transferMessage.className = 'message-box error';
        return;
      }

      var amountNum = Number(amount);
      if (isNaN(amountNum) || amountNum <= 0) {
        transferMessage.textContent = 'Please enter a valid amount greater than 0.';
        transferMessage.className = 'message-box error';
        return;
      }

      var fromBalance = balances[fromVal] || 0;
      if (amountNum > fromBalance) {
        transferMessage.textContent = 'Insufficient balance. Available: ' + formatBalance(fromBalance);
        transferMessage.className = 'message-box error';
        return;
      }

      // Deduct from source account
      balances[fromVal] -= amountNum;
      saveBalances();
      updateBalanceDisplay();

      transferMessage.textContent = 'Transfer successful! ₹' + amountNum.toLocaleString('en-IN') + ' transferred to ' + toVal + '. Reason: ' + (reason || 'N/A');
      transferMessage.className = 'message-box success';

      transferForm.reset();
    });
  }

  // Settings form
  const settingsForm = document.getElementById('settings-form');
  const settingsMessage = document.getElementById('settings-message');

  if (settingsForm) {
    settingsForm.addEventListener('submit', function (e) {
      e.preventDefault();
      settingsMessage.textContent = 'Settings saved successfully!';
      settingsMessage.className = 'message-box success';
    });
  }

  // Alerts practice
  const alertBtn = document.getElementById('bank-alert');
  const confirmBtn = document.getElementById('bank-confirm');
  const promptBtn = document.getElementById('bank-prompt');
  const alertLog = document.getElementById('bank-alert-log');

  if (alertBtn) {
    alertBtn.addEventListener('click', function () {
      alert('This is a demo alert for automation practice.');
      if (alertLog) {
        alertLog.textContent = 'Alert triggered and dismissed. Expected: browser alert with message.';
        alertLog.className = 'message-box success';
      }
    });
  }

  if (confirmBtn) {
    confirmBtn.addEventListener('click', function () {
      var result = confirm('Do you want to confirm this demo action?');
      if (alertLog) {
        alertLog.textContent = result
          ? 'Confirm dialog: user clicked OK. Expected: true/OK.'
          : 'Confirm dialog: user clicked Cancel. Expected: false/Cancel.';
        alertLog.className = 'message-box success';
      }
    });
  }

  if (promptBtn) {
    promptBtn.addEventListener('click', function () {
      var value = prompt('Enter a value for practice (e.g., "test123"):');
      if (alertLog) {
        alertLog.textContent =
          value === null
            ? 'Prompt dialog: user clicked Cancel. Expected: null.'
            : 'Prompt dialog: user entered "' + value + '". Expected: string value.';
        alertLog.className = 'message-box success';
      }
    });
  }

  // Initial update
  updateBalanceDisplay();
})();
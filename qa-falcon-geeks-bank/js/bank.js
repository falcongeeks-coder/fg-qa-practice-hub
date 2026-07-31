 const state = {
      loggedIn: false,
      otpVerified: false,
      cardFrozen: false,
      balances: {
        checking: 24860.45,
        savings: 56120.00,
        creditDue: 1245.92
      },
      beneficiaries: [
        { id: "BEN-1001", name: "Emma Stone", bank: "Northline Bank", account: "4550011288", nickname: "Landlord" },
        { id: "BEN-1002", name: "Liam Johnson", bank: "Crest Bank", account: "6712390044", nickname: "Brother" },
        { id: "BEN-1003", name: "Noah Smith", bank: "United City Bank", account: "8344552190", nickname: "Designer" },
        { id: "BEN-1004", name: "Ava Martinez", bank: "Axis Federal", account: "9981200456", nickname: "Consultant" }
      ],
      transactions: [
        { date: "2026-04-28", description: "Payroll Deposit", account: "checking", type: "credit", status: "completed", amount: 4850.00 },
        { date: "2026-04-27", description: "Electricity Bill", account: "checking", type: "debit", status: "completed", amount: 182.30 },
        { date: "2026-04-26", description: "Transfer to Savings", account: "checking", type: "debit", status: "completed", amount: 1200.00 },
        { date: "2026-04-26", description: "Transfer from Checking", account: "savings", type: "credit", status: "completed", amount: 1200.00 },
        { date: "2026-04-24", description: "Coffee District", account: "checking", type: "debit", status: "completed", amount: 14.50 },
        { date: "2026-04-23", description: "Insurance Premium", account: "checking", type: "debit", status: "pending", amount: 220.00 },
        { date: "2026-04-22", description: "Refund - Market Square", account: "checking", type: "credit", status: "completed", amount: 65.90 },
        { date: "2026-04-20", description: "Online Purchase", account: "checking", type: "debit", status: "failed", amount: 89.99 }
      ],
      tickets: [
        { id: "TKT-3001", topic: "Card issue", priority: "High", status: "Pending", subject: "Card declined at POS terminal" },
        { id: "TKT-3002", topic: "Login problem", priority: "Medium", status: "Resolved", subject: "OTP not received on first attempt" }
      ]
    };

    const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

    const els = {
      menuToggle: document.getElementById("menuToggle"),
      topNav: document.getElementById("topNav"),
      demoFillBtn: document.getElementById("demoFillBtn"),
      prefillLoginBtn: document.getElementById("prefillLoginBtn"),
      clearLoginBtn: document.getElementById("clearLoginBtn"),
      togglePasswordBtn: document.getElementById("togglePasswordBtn"),
      loginUsername: document.getElementById("loginUsername"),
      loginPassword: document.getElementById("loginPassword"),
      rememberMe: document.getElementById("rememberMe"),
      loginForm: document.getElementById("loginForm"),
      otpForm: document.getElementById("otpForm"),
      authStatus: document.getElementById("authStatus"),
      recoverForm: document.getElementById("recoverForm"),
      transferForm: document.getElementById("transferForm"),
      transferStatus: document.getElementById("transferStatus"),
      beneficiaryForm: document.getElementById("beneficiaryForm"),
      beneficiaryStatus: document.getElementById("beneficiaryStatus"),
      beneficiaryTableBody: document.getElementById("beneficiaryTableBody"),
      billPaymentForm: document.getElementById("billPaymentForm"),
      paymentStatus: document.getElementById("paymentStatus"),
      transactionsTableBody: document.getElementById("transactionsTableBody"),
      filterType: document.getElementById("filterType"),
      filterStatus: document.getElementById("filterStatus"),
      filterAccount: document.getElementById("filterAccount"),
      searchTransactions: document.getElementById("searchTransactions"),
      downloadTransactionsBtn: document.getElementById("downloadTransactionsBtn"),
      profileForm: document.getElementById("profileForm"),
      profileStatus: document.getElementById("profileStatus"),
      supportForm: document.getElementById("supportForm"),
      supportStatus: document.getElementById("supportStatus"),
      ticketsTableBody: document.getElementById("ticketsTableBody"),
      logoutBtn: document.getElementById("logoutBtn"),
      resetDemoBtn: document.getElementById("resetDemoBtn"),
      customerFirstName: document.getElementById("customerFirstName"),
      sessionState: document.getElementById("sessionState"),
      primaryBalance: document.getElementById("primaryBalance"),
      checkingCardBalance: document.getElementById("checkingCardBalance"),
      savingsBalance: document.getElementById("savingsBalance"),
      savingsCardBalance: document.getElementById("savingsCardBalance"),
      cardDueBalance: document.getElementById("cardDueBalance"),
      creditCardOutstanding: document.getElementById("creditCardOutstanding"),
      heroBalance: document.getElementById("heroBalance"),
      beneficiaryCountTop: document.getElementById("beneficiaryCountTop"),
      ticketCountTop: document.getElementById("ticketCountTop"),
      toggleCardBtn: document.getElementById("toggleCardBtn"),
      changePinBtn: document.getElementById("changePinBtn"),
      cardStatus: document.getElementById("cardStatus"),
      cardStateText: document.getElementById("cardStateText"),
      cardStateDesc: document.getElementById("cardStateDesc"),
      cardStatePill: document.getElementById("cardStatePill"),
      recentTransferText: document.getElementById("recentTransferText"),
      pendingApprovalsCount: document.getElementById("pendingApprovalsCount"),
      dashboardShell: document.getElementById("dashboardShell")
    };

    const otpInputs = Array.from(document.querySelectorAll(".otp-group input"));

    function showStatus(element, message, type = "success"){
      element.className = `status show ${type}`;
      element.textContent = message;
      clearTimeout(element._timer);
      element._timer = setTimeout(() => {
        element.classList.remove("show");
      }, 4000);
    }

    function formatMoney(value){
      return currency.format(value);
    }

    function capitalize(value){
      return value.charAt(0).toUpperCase() + value.slice(1);
    }

    function todayISO(){
      const d = new Date();
      return d.toISOString().split("T")[0];
    }

    function syncAuthState(){
      document.body.classList.toggle("logged-in", state.loggedIn);
      document.body.classList.toggle("otp-verified", state.loggedIn && state.otpVerified);
      els.sessionState.textContent = state.loggedIn ? (state.otpVerified ? "Logged in" : "OTP pending") : "Logged out";
    }

    function renderBalances(){
      els.primaryBalance.textContent = formatMoney(state.balances.checking);
      els.checkingCardBalance.textContent = formatMoney(state.balances.checking);
      els.savingsBalance.textContent = formatMoney(state.balances.savings);
      els.savingsCardBalance.textContent = formatMoney(state.balances.savings);
      els.cardDueBalance.textContent = formatMoney(state.balances.creditDue);
      els.creditCardOutstanding.textContent = `${formatMoney(state.balances.creditDue)} due`;
      els.heroBalance.textContent = formatMoney(state.balances.checking);
    }

    function renderBeneficiaries(){
      els.beneficiaryTableBody.innerHTML = "";
      state.beneficiaries.forEach((b) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${b.name}</td>
          <td>${b.bank}</td>
          <td>${b.account}</td>
          <td>${b.nickname}</td>
          <td><button class="btn btn-soft delete-beneficiary-btn" data-id="${b.id}" type="button">Delete</button></td>
        `;
        els.beneficiaryTableBody.appendChild(tr);
      });
      els.beneficiaryCountTop.textContent = state.beneficiaries.length;
    }

    function renderTransactions(){
      const typeFilter = els.filterType.value;
      const statusFilter = els.filterStatus.value;
      const accountFilter = els.filterAccount.value;
      const search = els.searchTransactions.value.trim().toLowerCase();

      const filtered = state.transactions.filter(t => {
        const matchType = typeFilter === "all" || t.type === typeFilter;
        const matchStatus = statusFilter === "all" || t.status === statusFilter;
        const matchAccount = accountFilter === "all" || t.account === accountFilter;
        const matchSearch = !search || t.description.toLowerCase().includes(search);
        return matchType && matchStatus && matchAccount && matchSearch;
      });

      els.transactionsTableBody.innerHTML = "";
      filtered.forEach(t => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${t.date}</td>
          <td>${t.description}</td>
          <td>${capitalize(t.account)}</td>
          <td><span class="pill ${t.type}">${t.type}</span></td>
          <td><span class="pill ${t.status}">${t.status}</span></td>
          <td>${t.type === "debit" ? "-" : "+"}${formatMoney(t.amount)}</td>
        `;
        els.transactionsTableBody.appendChild(tr);
      });
    }

    function renderTickets(){
      els.ticketsTableBody.innerHTML = "";
      state.tickets.forEach(ticket => {
        const tr = document.createElement("tr");
        const statusClass = ticket.status.toLowerCase() === "resolved" ? "completed" : "pending";
        tr.innerHTML = `
          <td>${ticket.id}</td>
          <td>${ticket.topic}</td>
          <td>${ticket.priority}</td>
          <td><span class="pill ${statusClass}">${ticket.status}</span></td>
          <td>${ticket.subject}</td>
        `;
        els.ticketsTableBody.appendChild(tr);
      });
      els.ticketCountTop.textContent = state.tickets.length;
    }

    function switchTab(targetId){
      document.querySelectorAll(".tab-btn").forEach(btn => {
        const active = btn.dataset.tab === targetId;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });

      document.querySelectorAll(".tab-panel").forEach(panel => {
        panel.classList.toggle("active", panel.id === targetId);
      });
    }

    function fillDemoCredentials(){
      els.loginUsername.value = "demo.user";
      els.loginPassword.value = "Bank@123";
      els.rememberMe.checked = true;
    }

    function clearOtpInputs(){
      otpInputs.forEach(input => input.value = "");
    }

    function ensureAuthenticated(statusEl){
      if(!state.loggedIn || !state.otpVerified){
        showStatus(statusEl, "Please complete login and OTP verification first.", "error");
        return false;
      }
      return true;
    }

    document.querySelectorAll(".tab-btn").forEach(btn => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    document.querySelectorAll("[data-tab-target]").forEach(btn => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tabTarget));
    });

    els.menuToggle.addEventListener("click", () => {
      const open = els.topNav.classList.toggle("open");
      els.menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    els.prefillLoginBtn.addEventListener("click", fillDemoCredentials);
    els.demoFillBtn.addEventListener("click", fillDemoCredentials);

    els.clearLoginBtn.addEventListener("click", () => {
      els.loginForm.reset();
      clearOtpInputs();
      showStatus(els.authStatus, "Login fields cleared.", "warn");
    });

    els.togglePasswordBtn.addEventListener("click", () => {
      const isPassword = els.loginPassword.type === "password";
      els.loginPassword.type = isPassword ? "text" : "password";
      els.togglePasswordBtn.textContent = isPassword ? "Hide Password" : "Show Password";
    });

    els.loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const username = els.loginUsername.value.trim();
      const password = els.loginPassword.value;

      if(!username || !password){
        showStatus(els.authStatus, "Username and password are required.", "error");
        return;
      }

      if(username === "demo.user" && password === "Bank@123"){
        state.loggedIn = true;
        state.otpVerified = false;
        syncAuthState();
        switchTab("otpPanel");
        clearOtpInputs();
        otpInputs[0].focus();
        showStatus(els.authStatus, "Credentials accepted. Please verify OTP using 246810.", "success");
      } else {
        state.loggedIn = false;
        state.otpVerified = false;
        syncAuthState();
        clearOtpInputs();
        showStatus(els.authStatus, "Invalid credentials. Try demo.user / Bank@123.", "error");
      }
    });

    otpInputs.forEach((input, index) => {
      input.addEventListener("input", () => {
        input.value = input.value.replace(/\D/g, "").slice(0,1);
        if(input.value && index < otpInputs.length - 1){
          otpInputs[index + 1].focus();
        }
      });

      input.addEventListener("keydown", (e) => {
        if(e.key === "Backspace" && !input.value && index > 0){
          otpInputs[index - 1].focus();
        }
      });
    });

    document.getElementById("fillOtpBtn").addEventListener("click", () => {
      const code = "246810".split("");
      otpInputs.forEach((input, index) => input.value = code[index]);
      showStatus(els.authStatus, "Demo OTP filled.", "success");
    });

    document.getElementById("resendOtpBtn").addEventListener("click", () => {
      showStatus(els.authStatus, "A new OTP has been sent. Demo OTP remains 246810.", "warn");
    });

    els.otpForm.addEventListener("submit", (e) => {
      e.preventDefault();

      if(!state.loggedIn){
        showStatus(els.authStatus, "Please login with valid credentials before OTP verification.", "error");
        return;
      }

      const enteredOtp = otpInputs.map(input => input.value).join("");
      if(enteredOtp === "246810"){
        state.otpVerified = true;
        syncAuthState();
        showStatus(els.authStatus, "Authentication successful. Dashboard access granted.", "success");
        document.getElementById("banking").scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        state.otpVerified = false;
        syncAuthState();
        showStatus(els.authStatus, "Invalid OTP. Use 246810.", "error");
      }
    });

    els.recoverForm.addEventListener("submit", (e) => {
      e.preventDefault();
      showStatus(els.authStatus, "Recovery request submitted successfully. This is a dummy confirmation.", "success");
      els.recoverForm.reset();
    });

    document.getElementById("transferDate").value = todayISO();
    document.getElementById("billDate").value = todayISO();

    els.transferForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if(!ensureAuthenticated(els.transferStatus)) return;

      const type = document.getElementById("transferType").value;
      const from = document.getElementById("fromAccount").value;
      const to = document.getElementById("toAccount").value;
      const amount = parseFloat(document.getElementById("transferAmount").value);
      const reference = document.getElementById("transferReference").value.trim() || "Fund Transfer";
      const date = document.getElementById("transferDate").value || todayISO();

      if(!amount || amount <= 0){
        showStatus(els.transferStatus, "Please enter a valid transfer amount.", "error");
        return;
      }

      if(from === to){
        showStatus(els.transferStatus, "From and To accounts cannot be the same.", "error");
        return;
      }

      if(state.balances[from] < amount){
        showStatus(els.transferStatus, "Insufficient funds for this transfer.", "error");
        return;
      }

      state.balances[from] -= amount;
      state.transactions.unshift({
        date,
        description: reference,
        account: from,
        type: "debit",
        status: "completed",
        amount
      });

      if(type === "internal" && (to === "checking" || to === "savings")){
        state.balances[to] += amount;
        state.transactions.unshift({
          date,
          description: reference,
          account: to,
          type: "credit",
          status: "completed",
          amount
        });
      }

      if(type === "beneficiary"){
        state.transactions.unshift({
          date,
          description: `Transfer to ${document.getElementById("toAccount").selectedOptions[0].text}`,
          account: from,
          type: "debit",
          status: "pending",
          amount: 0
        });
      }

      els.recentTransferText.textContent = reference;
      renderBalances();
      renderTransactions();
      showStatus(els.transferStatus, `Transfer of ${formatMoney(amount)} submitted successfully.`, "success");
      els.transferForm.reset();
      document.getElementById("transferDate").value = todayISO();
    });

    els.beneficiaryForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if(!ensureAuthenticated(els.beneficiaryStatus)) return;

      const name = document.getElementById("beneficiaryName").value.trim();
      const bank = document.getElementById("beneficiaryBank").value.trim();
      const account = document.getElementById("beneficiaryAccount").value.trim();
      const nickname = document.getElementById("beneficiaryNickname").value.trim() || "Personal";

      if(!name || !bank || !account){
        showStatus(els.beneficiaryStatus, "Name, bank, and account number are required.", "error");
        return;
      }

      const item = {
        id: `BEN-${Math.floor(1000 + Math.random() * 9000)}`,
        name, bank, account, nickname
      };

      state.beneficiaries.unshift(item);
      renderBeneficiaries();
      showStatus(els.beneficiaryStatus, `Beneficiary ${name} added successfully.`, "success");
      els.beneficiaryForm.reset();

      const option = document.createElement("option");
      option.value = item.id.toLowerCase();
      option.textContent = `${item.name} - ${item.account}`;
      document.getElementById("toAccount").appendChild(option);
    });

    document.addEventListener("click", (e) => {
      if(e.target.classList.contains("delete-beneficiary-btn")){
        if(!ensureAuthenticated(els.beneficiaryStatus)) return;
        const id = e.target.dataset.id;
        state.beneficiaries = state.beneficiaries.filter(b => b.id !== id);
        renderBeneficiaries();
        showStatus(els.beneficiaryStatus, `Beneficiary ${id} deleted.`, "warn");
      }
    });

    els.billPaymentForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if(!ensureAuthenticated(els.paymentStatus)) return;

      const category = document.getElementById("billerCategory").value;
      const billerName = document.getElementById("billerName").value.trim();
      const billAcc = document.getElementById("billAccountNumber").value.trim();
      const amount = parseFloat(document.getElementById("billAmount").value);
      const from = document.getElementById("billPayFrom").value;
      const date = document.getElementById("billDate").value || todayISO();

      if(!billerName || !billAcc || !amount || amount <= 0){
        showStatus(els.paymentStatus, "Please complete all required bill payment fields.", "error");
        return;
      }

      if(state.balances[from] < amount){
        showStatus(els.paymentStatus, "Insufficient funds to pay this bill.", "error");
        return;
      }

      state.balances[from] -= amount;
      state.transactions.unshift({
        date,
        description: `${category} - ${billerName}`,
        account: from,
        type: "debit",
        status: "completed",
        amount
      });

      renderBalances();
      renderTransactions();
      showStatus(els.paymentStatus, `Bill payment to ${billerName} for ${formatMoney(amount)} completed.`, "success");
      els.billPaymentForm.reset();
      document.getElementById("billDate").value = todayISO();
    });

    [els.filterType, els.filterStatus, els.filterAccount, els.searchTransactions].forEach(el => {
      el.addEventListener("input", renderTransactions);
      el.addEventListener("change", renderTransactions);
    });

    els.downloadTransactionsBtn.addEventListener("click", () => {
      const headers = ["Date", "Description", "Account", "Type", "Status", "Amount"];
      const rows = state.transactions.map(t => [t.date, t.description, t.account, t.type, t.status, t.amount]);
      const csv = [headers, ...rows].map(row => row.join(",")).join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "transactions.csv";
      a.click();
      URL.revokeObjectURL(url);
    });

    els.profileForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if(!ensureAuthenticated(els.profileStatus)) return;

      const firstName = document.getElementById("profileFirstName").value.trim();
      if(!firstName){
        showStatus(els.profileStatus, "First name cannot be empty.", "error");
        return;
      }

      els.customerFirstName.textContent = firstName;
      showStatus(els.profileStatus, "Profile updated successfully.", "success");
    });

    els.supportForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if(!ensureAuthenticated(els.supportStatus)) return;

      const topic = document.getElementById("ticketTopic").value;
      const priority = document.getElementById("ticketPriority").value;
      const subject = document.getElementById("ticketSubject").value.trim();
      const message = document.getElementById("ticketMessage").value.trim();

      if(!subject || !message){
        showStatus(els.supportStatus, "Subject and message are required.", "error");
        return;
      }

      state.tickets.unshift({
        id: `TKT-${Math.floor(3000 + Math.random() * 7000)}`,
        topic,
        priority,
        status: "Pending",
        subject
      });

      renderTickets();
      showStatus(els.supportStatus, "Support ticket created successfully.", "success");
      els.supportForm.reset();
    });

    els.toggleCardBtn.addEventListener("click", () => {
      if(!ensureAuthenticated(els.cardStatus)) return;

      state.cardFrozen = !state.cardFrozen;
      const frozen = state.cardFrozen;
      els.cardStateText.textContent = frozen ? "Frozen" : "Active";
      els.cardStateDesc.textContent = frozen
        ? "Card is blocked for all transactions until reactivated."
        : "Card is enabled for online and POS transactions.";
      els.cardStatePill.textContent = frozen ? "Frozen" : "Active";
      els.cardStatePill.className = `pill ${frozen ? "failed" : "completed"}`;
      els.toggleCardBtn.textContent = frozen ? "Unfreeze Card" : "Freeze Card";
      showStatus(els.cardStatus, frozen ? "Card frozen successfully." : "Card reactivated successfully.", frozen ? "warn" : "success");
    });

    els.changePinBtn.addEventListener("click", () => {
      if(!ensureAuthenticated(els.cardStatus)) return;
      showStatus(els.cardStatus, "New PIN generated: 4829 (dummy display for testing).", "success");
    });

    els.logoutBtn.addEventListener("click", () => {
      state.loggedIn = false;
      state.otpVerified = false;
      syncAuthState();
      clearOtpInputs();
      showStatus(els.authStatus, "You have been logged out.", "warn");
      switchTab("loginPanel");
      document.getElementById("auth").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    els.resetDemoBtn.addEventListener("click", () => {
      location.reload();
    });

    document.querySelectorAll(".side-link").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".side-link").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const target = document.querySelector(btn.dataset.scroll);
        if(target){
          target.scrollIntoView({ behavior:"smooth", block:"start" });
        }
      });
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if(entry.isIntersecting){
          entry.target.classList.add("visible");
        }
      });
    }, { threshold: .15 });

    document.querySelectorAll(".reveal").forEach(el => observer.observe(el));

    renderBalances();
    renderBeneficiaries();
    renderTransactions();
    renderTickets();
    syncAuthState();

    document.getElementById("upcomingBillCount").textContent = "3";
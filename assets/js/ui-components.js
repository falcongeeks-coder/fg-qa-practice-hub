(function () {
  // Alerts, Confirm, and Prompt section
  const uiAlertBtn = document.getElementById('ui-alert');
  const uiConfirmBtn = document.getElementById('ui-confirm');
  const uiPromptBtn = document.getElementById('ui-prompt');
  const uiAlertMsg = document.getElementById('ui-alert-msg');

  if (uiAlertBtn) {
    uiAlertBtn.addEventListener('click', () => {
      alert('This is a sample alert for automation practice.');
      if (uiAlertMsg) {
        uiAlertMsg.textContent = 'Alert was triggered and dismissed.';
        uiAlertMsg.className = 'message-box';
      }
    });
  }

  if (uiConfirmBtn) {
    uiConfirmBtn.addEventListener('click', () => {
      const result = confirm('Do you want to confirm this action?');
      if (uiAlertMsg) {
        uiAlertMsg.textContent = result
          ? 'Confirm dialog: user clicked OK.'
          : 'Confirm dialog: user clicked Cancel.';
        uiAlertMsg.className = 'message-box success';
      }
    });
  }

  if (uiPromptBtn) {
    uiPromptBtn.addEventListener('click', () => {
      const value = prompt('Enter a value for practice:');
      if (uiAlertMsg) {
        uiAlertMsg.textContent =
          value === null
            ? 'Prompt dialog: user clicked Cancel.'
            : `Prompt dialog: user entered "${value}".`;
        uiAlertMsg.className = 'message-box success';
      }
    });
  }

  // Custom Modal Dialog section
  const openModalBtn = document.getElementById('open-modal');
  const modalResult = document.getElementById('modal-result');
  const uiModal = document.getElementById('ui-modal');
  const modalConfirmBtn = document.getElementById('modal-confirm');
  const modalCloseBtn = document.getElementById('modal-close');

  function openModal() {
    if (uiModal) {
      uiModal.style.display = 'flex';
    }
  }

  function closeModal() {
    if (uiModal) {
      uiModal.style.display = 'none';
    }
  }

  if (openModalBtn) {
    openModalBtn.addEventListener('click', openModal);
  }

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', () => {
      closeModal();
      if (modalResult) {
        modalResult.textContent = 'Modal closed via Close button.';
        modalResult.className = 'message-box';
      }
    });
  }

  if (modalConfirmBtn) {
    modalConfirmBtn.addEventListener('click', () => {
      closeModal();
      if (modalResult) {
        modalResult.textContent = 'Modal confirmed via Confirm button.';
        modalResult.className = 'message-box success';
      }
    });
  }

  // Close modal when clicking overlay
  if (uiModal) {
    uiModal.addEventListener('click', (e) => {
      if (e.target === uiModal) {
        closeModal();
        if (modalResult) {
          modalResult.textContent = 'Modal closed by clicking overlay.';
          modalResult.className = 'message-box';
        }
      }
    });
  }

  // Static and Dynamic Tables section
  const addTableRowBtn = document.getElementById('add-table-row');
  const tableResult = document.getElementById('table-result');
  const staticTable = document.querySelector('table[aria-label="Static table for UI practice"]');
  const staticTableBody = staticTable?.querySelector('tbody');

  if (addTableRowBtn && staticTableBody) {
    addTableRowBtn.addEventListener('click', () => {
      const features = ['Checkout', 'Profile', 'Settings', 'Notifications'];
      const statuses = ['Stable', 'Flaky', 'WIP'];
      const randomFeature = features[Math.floor(Math.random() * features.length)];
      const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];

      const newRow = document.createElement('tr');
      newRow.innerHTML = `
        <td>${randomFeature}</td>
        <td>${randomStatus}</td>
      `;
      staticTableBody.appendChild(newRow);

      if (tableResult) {
        tableResult.textContent = `Row added: ${randomFeature} - ${randomStatus}`;
        tableResult.className = 'message-box success';
      }
    });
  }

  // Dropdowns and Selects section
  const getSelectionsBtn = document.getElementById('get-selections');
  const selectResult = document.getElementById('select-result');
  const countrySelect = document.getElementById('country-select');
  const browserMulti = document.getElementById('browser-multi');

  if (getSelectionsBtn) {
    getSelectionsBtn.addEventListener('click', () => {
      const country = countrySelect?.value || 'None';
      const selectedBrowsers = Array.from(browserMulti?.selectedOptions || [])
        .map((opt) => opt.value)
        .join(', ') || 'None';

      if (selectResult) {
        selectResult.textContent = `Country: ${country} | Browsers: ${selectedBrowsers}`;
        selectResult.className = 'message-box success';
      }
    });
  }

  if (countrySelect) {
    countrySelect.addEventListener('change', () => {
      if (selectResult) {
        selectResult.textContent = `Country selected: ${countrySelect.value}`;
        selectResult.className = 'message-box';
      }
    });
  }

  // Drag and Drop section
  const dragSource = document.getElementById('drag-source');
  const dragTarget = document.getElementById('drag-target');
  const dragResult = document.getElementById('drag-result');

  if (dragSource && dragTarget) {
    dragSource.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', 'dragged');
      dragSource.style.opacity = '0.5';
    });

    dragSource.addEventListener('dragend', () => {
      dragSource.style.opacity = '1';
    });

    dragTarget.addEventListener('dragover', (e) => {
      e.preventDefault();
      dragTarget.style.background = 'var(--primary-soft)';
      dragTarget.style.borderColor = 'var(--primary)';
    });

    dragTarget.addEventListener('dragleave', () => {
      dragTarget.style.background = 'var(--surface-2)';
      dragTarget.style.borderColor = 'var(--border)';
    });

    dragTarget.addEventListener('drop', (e) => {
      e.preventDefault();
      const data = e.dataTransfer.getData('text/plain');
      dragTarget.style.background = 'var(--surface-2)';
      dragTarget.style.borderColor = 'var(--border)';

      if (data === 'dragged' && dragResult) {
        dragResult.textContent = 'Drag and drop successful! Element dropped into target zone.';
        dragResult.className = 'message-box success';
      }
    });
  }

  // Iframe Content section
  const loadIframeBtn = document.getElementById('load-iframe');
  const clickIframeBtnBtn = document.getElementById('click-iframe-btn');
  const iframeResult = document.getElementById('iframe-result');
  const uiIframe = document.getElementById('ui-iframe');

  function loadIframeContent() {
    if (!uiIframe) return;
    const iframeDoc = uiIframe.contentDocument || uiIframe.contentWindow.document;
    iframeDoc.open();
    iframeDoc.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body {
            font-family: system-ui, -apple-system, sans-serif;
            padding: 1rem;
            background: var(--surface, #fff);
            color: var(--text, #000);
          }
          button {
            padding: 0.6rem 1rem;
            border-radius: 0.5rem;
            border: 1px solid var(--border, #ccc);
            background: var(--primary, #007bff);
            color: #fff;
            cursor: pointer;
          }
        </style>
      </head>
      <body>
        <p>This content is inside an iframe.</p>
        <button id="iframe-action-btn">Iframe Action</button>
      </body>
      </html>
    `);
    iframeDoc.close();
  }

  if (loadIframeBtn) {
    loadIframeBtn.addEventListener('click', () => {
      loadIframeContent();
      if (iframeResult) {
        iframeResult.textContent = 'Iframe content loaded.';
        iframeResult.className = 'message-box success';
      }
    });
  }

  if (clickIframeBtnBtn && uiIframe) {
    clickIframeBtnBtn.addEventListener('click', () => {
      try {
        const iframeDoc = uiIframe.contentDocument || uiIframe.contentWindow.document;
        const btn = iframeDoc.getElementById('iframe-action-btn');
        if (btn) {
          btn.click();
          if (iframeResult) {
            iframeResult.textContent = 'Button inside iframe clicked successfully.';
            iframeResult.className = 'message-box success';
          }
        } else {
          if (iframeResult) {
            iframeResult.textContent = 'Iframe not loaded or button not found. Click "Load iframe" first.';
            iframeResult.className = 'message-box error';
          }
        }
      } catch (err) {
        if (iframeResult) {
          iframeResult.textContent = 'Error accessing iframe content. Ensure same-origin.';
          iframeResult.className = 'message-box error';
        }
      }
    });
  }
})();
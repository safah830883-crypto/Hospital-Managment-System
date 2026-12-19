/* ==========================================================================
   MedCare HMS — Billing Management View
   ========================================================================== */

window.BillingView = (function () {
  const state = {
    search: '',
    status: 'All'
  };

  function getFiltered() {
    const q = state.search.trim().toLowerCase();
    return Store.getBills()
      .filter(b => {
        if (state.status !== 'All' && b.status !== state.status) return false;
        if (!q) return true;
        const p = Store.getPatientById(b.patientId);
        return [b.id, p?.name, b.department, b.status, b.paymentMethod]
          .some(v => String(v || '').toLowerCase().includes(q));
      })
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }

  function render(container) {
    const all = Store.getBills();
    const filtered = getFiltered();

    let totalPaid = 0;
    let totalPending = 0;
    let totalOverdue = 0;
    let grandTotal = 0;
    all.forEach(b => {
      const t = Store.calcBillTotals(b);
      grandTotal += t.total;
      totalPaid += t.paid;
      if (b.status === 'Overdue') totalOverdue += t.balance;
      else if (b.status !== 'Paid') totalPending += t.balance;
    });

    container.innerHTML = `
      <div class="stack-lg view-enter">
        <!-- Billing KPI Strip -->
        <section class="grid-4">
          <div class="stat-card no-click">
            <div class="stat-top">
              <div>
                <div class="stat-label">Total Payments Collected</div>
                <div class="stat-value" style="color:var(--success);font-size:26px;">${UI.formatCurrency(totalPaid)}</div>
              </div>
              <div class="stat-icon emerald">${Icons.get('checkCircle')}</div>
            </div>
            <div class="stat-footer">
              <span>${all.filter(b => b.status === 'Paid').length} paid invoice${all.filter(b => b.status === 'Paid').length === 1 ? '' : 's'}</span>
              <span class="trend-pill up">${grandTotal > 0 ? Math.round((totalPaid / grandTotal) * 100) : 0}%</span>
            </div>
          </div>

          <div class="stat-card no-click">
            <div class="stat-top">
              <div>
                <div class="stat-label">Pending Balance</div>
                <div class="stat-value" style="color:var(--warning);font-size:26px;">${UI.formatCurrency(totalPending)}</div>
              </div>
              <div class="stat-icon amber">${Icons.get('clock')}</div>
            </div>
            <div class="stat-footer">
              <span>${all.filter(b => b.status === 'Pending' || b.status === 'Partial').length} awaiting settlement</span>
            </div>
          </div>

          <div class="stat-card no-click">
            <div class="stat-top">
              <div>
                <div class="stat-label">Overdue Amount</div>
                <div class="stat-value" style="color:var(--danger);font-size:26px;">${UI.formatCurrency(totalOverdue)}</div>
              </div>
              <div class="stat-icon rose">${Icons.get('alertTriangle')}</div>
            </div>
            <div class="stat-footer">
              <span>${all.filter(b => b.status === 'Overdue').length} overdue invoice${all.filter(b => b.status === 'Overdue').length === 1 ? '' : 's'}</span>
            </div>
          </div>

          <div class="stat-card no-click">
            <div class="stat-top">
              <div>
                <div class="stat-label">Total Billed Amount</div>
                <div class="stat-value" style="font-size:26px;">${UI.formatCurrency(grandTotal)}</div>
              </div>
              <div class="stat-icon blue">${Icons.get('receipt')}</div>
            </div>
            <div class="stat-footer">
              <span>${all.length} total invoices issued</span>
            </div>
          </div>
        </section>

        <!-- Invoices Table Card -->
        <section class="card">
          <div class="card-header">
            <div class="toolbar-left">
              <div class="input-search">
                ${Icons.get('search')}
                <input type="text" id="billSearchInput" placeholder="Search invoice #, patient..." value="${UI.escapeHtml(state.search)}" />
              </div>
              <div class="tab-pills" role="tablist">
                ${['All', 'Paid', 'Pending', 'Partial', 'Overdue'].map(st => `
                  <button type="button" class="tab-pill ${state.status === st ? 'active' : ''}" data-status="${st}">${st}</button>
                `).join('')}
              </div>
            </div>
            <div class="toolbar-right">
              <button type="button" class="btn btn-secondary btn-sm" id="exportBillsBtn">${Icons.get('download')} Export CSV</button>
              <button type="button" class="btn btn-primary btn-sm" id="createBillBtn">${Icons.get('plus')} Create Bill</button>
            </div>
          </div>

          <div class="table-responsive">
            ${filtered.length ? `
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Invoice #</th>
                    <th>Patient</th>
                    <th>Department</th>
                    <th>Issued / Due</th>
                    <th>Total</th>
                    <th>Paid</th>
                    <th>Balance</th>
                    <th>Status</th>
                    <th class="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${filtered.map(b => {
                    const p = Store.getPatientById(b.patientId);
                    const t = Store.calcBillTotals(b);
                    return `
                      <tr>
                        <td><span class="id-tag">${UI.escapeHtml(b.id)}</span></td>
                        <td>
                          <div class="cell-title">${UI.escapeHtml(p ? p.name : 'Unknown Patient')}</div>
                          <div class="cell-sub">${UI.escapeHtml(b.paymentMethod || '—')}</div>
                        </td>
                        <td>${UI.escapeHtml(b.department)}</td>
                        <td>
                          <div>${UI.formatDate(b.date)}</div>
                          <div class="cell-sub">Due: ${UI.formatDate(b.dueDate)}</div>
                        </td>
                        <td class="fw-bold">${UI.formatCurrency(t.total)}</td>
                        <td class="text-success fw-bold">${UI.formatCurrency(t.paid)}</td>
                        <td class="${t.balance > 0 ? 'text-warning fw-bold' : 'text-muted'}">${UI.formatCurrency(t.balance)}</td>
                        <td>${UI.statusBadge(b.status)}</td>
                        <td class="text-right">
                          <div class="row-actions">
                            <button type="button" class="action-icon-btn" data-action="view" data-id="${UI.escapeHtml(b.id)}" title="View / Print Invoice">${Icons.get('printer')}</button>
                            ${b.status !== 'Paid' ? `
                              <button type="button" class="action-icon-btn success" data-action="pay" data-id="${UI.escapeHtml(b.id)}" title="Record Payment">${Icons.get('dollar')}</button>
                            ` : ''}
                            <button type="button" class="action-icon-btn" data-action="edit" data-id="${UI.escapeHtml(b.id)}" title="Edit Bill">${Icons.get('edit')}</button>
                            <button type="button" class="action-icon-btn danger" data-action="delete" data-id="${UI.escapeHtml(b.id)}" title="Delete">${Icons.get('trash')}</button>
                          </div>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            ` : UI.emptyState(
              'receipt',
              'No invoices found',
              'Create a patient bill to start tracking hospital revenue and payment status.',
              `<button type="button" class="btn btn-primary btn-sm" id="emptyCreateBillBtn">${Icons.get('plus')} Create Bill</button>`
            )}
          </div>
        </section>
      </div>
    `;

    // Events
    const sInput = container.querySelector('#billSearchInput');
    sInput?.addEventListener('input', e => {
      state.search = e.target.value;
      const pos = e.target.selectionStart;
      render(container);
      const ref = container.querySelector('#billSearchInput');
      if (ref) { ref.focus(); ref.setSelectionRange(pos, pos); }
    });
    container.querySelectorAll('[data-status]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.status = btn.getAttribute('data-status');
        render(container);
      });
    });
    container.querySelector('#createBillBtn')?.addEventListener('click', () => openFormModal());
    container.querySelector('#emptyCreateBillBtn')?.addEventListener('click', () => openFormModal());
    container.querySelector('#exportBillsBtn')?.addEventListener('click', () => {
      UI.exportCSV(
        'billing_report.csv',
        ['Invoice ID', 'Patient', 'Department', 'Date', 'Due Date', 'Total', 'Paid', 'Balance', 'Method', 'Status'],
        filtered.map(b => {
          const t = Store.calcBillTotals(b);
          return [b.id, Store.getPatientById(b.patientId)?.name || '', b.department, b.date, b.dueDate, t.total.toFixed(2), t.paid.toFixed(2), t.balance.toFixed(2), b.paymentMethod, b.status];
        })
      );
    });

    container.querySelectorAll('[data-action]').forEach(btn => {
      const id = btn.getAttribute('data-id');
      const act = btn.getAttribute('data-action');
      btn.addEventListener('click', async () => {
        if (act === 'view') openInvoiceModal(id);
        else if (act === 'pay') openPaymentModal(id);
        else if (act === 'edit') openFormModal(id);
        else if (act === 'delete') {
          const ok = await UI.confirm({
            title: 'Delete Invoice',
            message: `Permanently delete invoice ${id}?`,
            confirmText: 'Delete Invoice',
            variant: 'danger'
          });
          if (ok) {
            Store.deleteBill(id);
            UI.toast(`Deleted invoice ${id}`, 'info');
            App.refreshCurrentView();
          }
        }
      });
    });
  }

  function openFormModal(billId, prefill) {
    const existing = billId ? Store.getBillById(billId) : null;
    const isEdit = !!existing;
    const patients = Store.getPatients();
    if (!patients.length) {
      UI.toast('Please add a patient before creating a bill.', 'warning');
      return;
    }

    const bill = existing ? JSON.parse(JSON.stringify(existing)) : {
      patientId: prefill?.patientId || patients[0].id,
      department: prefill?.department || patients[0].department || 'General Medicine',
      date: Store.isoOffset(0),
      dueDate: Store.isoOffset(14),
      items: [{ desc: 'Specialist Consultation', qty: 1, rate: 180 }],
      discount: 0,
      taxRate: 5,
      amountPaid: 0,
      paymentMethod: 'Card',
      status: 'Pending',
      notes: ''
    };

    UI.openModal({
      title: isEdit ? `Edit Invoice ${bill.id}` : 'Create Patient Bill',
      subtitle: 'Add itemized charges — totals calculate automatically',
      size: 'lg',
      body: `
        <form id="billForm" class="stack-md">
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Patient <span class="req">*</span></label>
              <select name="patientId" id="bfPatient" class="form-control" required>${UI.patientOptions(bill.patientId)}</select>
            </div>
            <div class="form-group">
              <label class="form-label">Department</label>
              <select name="department" id="bfDept" class="form-control">${UI.deptOptions(bill.department)}</select>
            </div>
            <div class="form-group">
              <label class="form-label">Invoice Date</label>
              <input type="date" name="date" class="form-control" value="${UI.escapeHtml(bill.date)}" />
            </div>
            <div class="form-group">
              <label class="form-label">Due Date</label>
              <input type="date" name="dueDate" class="form-control" value="${UI.escapeHtml(bill.dueDate)}" />
            </div>
            <div class="form-group">
              <label class="form-label">Payment Method</label>
              <select name="paymentMethod" class="form-control">
                ${['Card', 'Cash', 'Insurance', 'Bank Transfer', 'Pending'].map(m => `<option value="${m}"${bill.paymentMethod === m ? ' selected' : ''}>${m}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Payment Status</label>
              <select name="status" id="bfStatus" class="form-control">
                ${['Pending', 'Partial', 'Paid', 'Overdue'].map(s => `<option value="${s}"${bill.status === s ? ' selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
          </div>

          <!-- Dynamic Line Items -->
          <div>
            <div class="flex-between mb-12">
              <label class="form-label" style="margin:0;">Billable Services &amp; Charges</label>
              <button type="button" class="btn btn-soft btn-xs" id="addLineItemBtn">${Icons.get('plus')} Add Item</button>
            </div>
            <div class="line-items-box">
              <div class="line-items-head">
                <div>Description</div>
                <div>Qty</div>
                <div>Unit Price ($)</div>
                <div style="text-align:right;">Amount</div>
                <div></div>
              </div>
              <div id="lineItemsContainer"></div>
            </div>
          </div>

          <div class="form-grid" style="align-items:start;">
            <div class="stack-md">
              <div class="form-grid">
                <div class="form-group">
                  <label class="form-label">Discount ($)</label>
                  <input type="number" name="discount" id="bfDiscount" min="0" step="0.01" class="form-control" value="${bill.discount || 0}" />
                </div>
                <div class="form-group">
                  <label class="form-label">Tax Rate (%)</label>
                  <input type="number" name="taxRate" id="bfTax" min="0" max="50" step="0.5" class="form-control" value="${bill.taxRate || 0}" />
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Amount Already Paid ($)</label>
                <input type="number" name="amountPaid" id="bfPaid" min="0" step="0.01" class="form-control" value="${bill.amountPaid || 0}" />
              </div>
              <div class="form-group">
                <label class="form-label">Notes</label>
                <textarea name="notes" class="form-control" style="min-height:60px;" placeholder="Insurance claim ref, discharge notes...">${UI.escapeHtml(bill.notes)}</textarea>
              </div>
            </div>

            <div class="bill-totals-box" id="bfTotalsBox"></div>
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" id="bfCancelBtn">Cancel</button>
        <button type="submit" form="billForm" class="btn btn-primary">${Icons.get('check')} ${isEdit ? 'Save Invoice' : 'Create Invoice'}</button>
      `,
      onMount(dialog) {
        dialog.querySelector('#bfCancelBtn').addEventListener('click', UI.closeModal);
        const itemsContainer = dialog.querySelector('#lineItemsContainer');
        const totalsBox = dialog.querySelector('#bfTotalsBox');
        const discountIn = dialog.querySelector('#bfDiscount');
        const taxIn = dialog.querySelector('#bfTax');
        const paidIn = dialog.querySelector('#bfPaid');
        const statusSel = dialog.querySelector('#bfStatus');

        function renderLineItems() {
          itemsContainer.innerHTML = bill.items.map((it, idx) => `
            <div class="line-item-row" data-idx="${idx}">
              <input type="text" class="form-control li-desc" value="${UI.escapeHtml(it.desc)}" placeholder="Service or medication..." required />
              <input type="number" class="form-control li-qty" min="1" step="1" value="${it.qty}" />
              <input type="number" class="form-control li-rate" min="0" step="0.01" value="${it.rate}" />
              <div class="li-amount fw-bold" style="text-align:right;font-size:13px;">${UI.formatCurrency((it.qty || 0) * (it.rate || 0))}</div>
              <button type="button" class="action-icon-btn danger li-del" title="Remove item" ${bill.items.length <= 1 ? 'disabled' : ''}>${Icons.get('trash')}</button>
            </div>
          `).join('');

          itemsContainer.querySelectorAll('.line-item-row').forEach(row => {
            const idx = Number(row.getAttribute('data-idx'));
            row.querySelector('.li-desc').addEventListener('input', e => { bill.items[idx].desc = e.target.value; });
            row.querySelector('.li-qty').addEventListener('input', e => {
              bill.items[idx].qty = Math.max(0, Number(e.target.value) || 0);
              row.querySelector('.li-amount').textContent = UI.formatCurrency(bill.items[idx].qty * bill.items[idx].rate);
              updateTotals();
            });
            row.querySelector('.li-rate').addEventListener('input', e => {
              bill.items[idx].rate = Math.max(0, Number(e.target.value) || 0);
              row.querySelector('.li-amount').textContent = UI.formatCurrency(bill.items[idx].qty * bill.items[idx].rate);
              updateTotals();
            });
            row.querySelector('.li-del').addEventListener('click', () => {
              if (bill.items.length > 1) {
                bill.items.splice(idx, 1);
                renderLineItems();
                updateTotals();
              }
            });
          });
        }

        function updateTotals() {
          bill.discount = Math.max(0, Number(discountIn.value) || 0);
          bill.taxRate = Math.max(0, Number(taxIn.value) || 0);
          bill.amountPaid = statusSel.value === 'Paid' ? 9999999 : Math.max(0, Number(paidIn.value) || 0);
          const t = Store.calcBillTotals(bill);
          if (statusSel.value === 'Paid') paidIn.value = t.total.toFixed(2);
          totalsBox.innerHTML = `
            <div class="bill-total-row"><span>Subtotal</span><span class="fw-bold">${UI.formatCurrency(t.subtotal)}</span></div>
            <div class="bill-total-row"><span>Discount</span><span class="text-danger">-${UI.formatCurrency(t.discount)}</span></div>
            <div class="bill-total-row"><span>Tax (${t.taxRate}%)</span><span>${UI.formatCurrency(t.tax)}</span></div>
            <div class="bill-total-row grand"><span>Total Due</span><span>${UI.formatCurrency(t.total)}</span></div>
            <div class="bill-total-row"><span>Paid</span><span class="text-success fw-bold">${UI.formatCurrency(t.paid)}</span></div>
            <div class="bill-total-row"><span>Balance</span><span class="fw-bold">${UI.formatCurrency(t.balance)}</span></div>
          `;
        }

        dialog.querySelector('#addLineItemBtn').addEventListener('click', () => {
          bill.items.push({ desc: '', qty: 1, rate: 0 });
          renderLineItems();
        });
        dialog.querySelector('#bfPatient').addEventListener('change', e => {
          const p = Store.getPatientById(e.target.value);
          if (p) dialog.querySelector('#bfDept').value = p.department;
        });
        discountIn.addEventListener('input', updateTotals);
        taxIn.addEventListener('input', updateTotals);
        paidIn.addEventListener('input', updateTotals);
        statusSel.addEventListener('change', updateTotals);

        renderLineItems();
        updateTotals();

        dialog.querySelector('#billForm').addEventListener('submit', e => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const cleanItems = bill.items.filter(i => i.desc.trim() !== '');
          if (!cleanItems.length) {
            UI.toast('Please add at least one line item with a description.', 'error');
            return;
          }
          const payload = {
            patientId: fd.get('patientId'),
            department: fd.get('department'),
            date: fd.get('date') || Store.isoOffset(0),
            dueDate: fd.get('dueDate') || Store.isoOffset(14),
            paymentMethod: fd.get('paymentMethod'),
            status: fd.get('status'),
            discount: Number(fd.get('discount')) || 0,
            taxRate: Number(fd.get('taxRate')) || 0,
            amountPaid: Number(fd.get('amountPaid')) || 0,
            items: cleanItems,
            notes: fd.get('notes').trim()
          };
          if (isEdit) {
            Store.updateBill(bill.id, payload);
            UI.toast(`Updated invoice ${bill.id}`);
          } else {
            Store.addBill(payload);
            UI.toast('Invoice created successfully');
          }
          UI.closeModal();
          App.refreshCurrentView();
        });
      }
    });
  }

  function openPaymentModal(billId) {
    const bill = Store.getBillById(billId);
    if (!bill) return;
    const t = Store.calcBillTotals(bill);

    UI.openModal({
      title: `Record Payment — ${bill.id}`,
      subtitle: `Remaining balance: ${UI.formatCurrency(t.balance)}`,
      size: 'sm',
      body: `
        <form id="payForm" class="stack-md">
          <div class="detail-item">
            <div class="flex-between"><span class="cell-sub">Total Invoice</span><span class="fw-bold">${UI.formatCurrency(t.total)}</span></div>
            <div class="flex-between" style="margin-top:4px;"><span class="cell-sub">Already Paid</span><span class="text-success fw-bold">${UI.formatCurrency(t.paid)}</span></div>
            <div class="flex-between" style="margin-top:4px;border-top:1px solid var(--border);padding-top:6px;"><span class="cell-sub fw-bold">Balance Due</span><span class="text-warning fw-bold">${UI.formatCurrency(t.balance)}</span></div>
          </div>
          <div class="form-group">
            <label class="form-label">Payment Amount ($) <span class="req">*</span></label>
            <input type="number" name="amount" class="form-control" min="0.01" max="${t.balance.toFixed(2)}" step="0.01" value="${t.balance.toFixed(2)}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Payment Method</label>
            <select name="method" class="form-control">
              ${['Card', 'Cash', 'Insurance', 'Bank Transfer'].map(m => `<option value="${m}"${bill.paymentMethod === m ? ' selected' : ''}>${m}</option>`).join('')}
            </select>
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" id="payCancelBtn">Cancel</button>
        <button type="submit" form="payForm" class="btn btn-success">${Icons.get('check')} Confirm Payment</button>
      `,
      onMount(dialog) {
        dialog.querySelector('#payCancelBtn').addEventListener('click', UI.closeModal);
        dialog.querySelector('#payForm').addEventListener('submit', e => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const amt = Number(fd.get('amount')) || 0;
          const newPaid = Math.min(t.total, Math.round((t.paid + amt) * 100) / 100);
          const newStatus = newPaid >= t.total ? 'Paid' : 'Partial';
          Store.updateBill(bill.id, {
            amountPaid: newPaid,
            paymentMethod: fd.get('method'),
            status: newStatus
          });
          UI.toast(`Recorded payment of ${UI.formatCurrency(amt)} for ${bill.id}`);
          UI.closeModal();
          App.refreshCurrentView();
        });
      }
    });
  }

  function openInvoiceModal(billId) {
    const bill = Store.getBillById(billId);
    if (!bill) return;
    const p = Store.getPatientById(bill.patientId);
    const t = Store.calcBillTotals(bill);

    UI.openModal({
      title: `Invoice ${bill.id}`,
      subtitle: 'Official hospital billing statement',
      size: 'lg',
      body: `
        <div class="invoice-sheet">
          <div class="invoice-header">
            <div class="flex-center" style="gap:12px;">
              <div class="brand-logo">${Icons.get('hospitalCross')}</div>
              <div>
                <div style="font-size:20px;font-weight:800;color:var(--text-primary);">MedCare Hospital</div>
                <div class="cell-sub">120 Medical Center Blvd &bull; +1 (555) 201-0000</div>
              </div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:20px;font-weight:800;color:var(--primary-dark);">${UI.escapeHtml(bill.id)}</div>
              <div style="margin-top:4px;">${UI.statusBadge(bill.status)}</div>
            </div>
          </div>

          <div class="invoice-meta-grid">
            <div>
              <div class="detail-label">Billed To</div>
              <div class="fw-bold" style="font-size:15px;margin-top:3px;">${UI.escapeHtml(p ? p.name : 'Unknown Patient')}</div>
              <div class="cell-sub">${UI.escapeHtml(p ? p.id : '')} &bull; ${UI.escapeHtml(p ? p.phone : '')}</div>
              <div class="cell-sub">${UI.escapeHtml(p ? p.address : '')}</div>
            </div>
            <div style="text-align:right;">
              <div class="detail-label">Invoice Details</div>
              <div style="margin-top:3px;font-size:13px;"><strong>Issued:</strong> ${UI.formatDate(bill.date)}</div>
              <div style="font-size:13px;"><strong>Due Date:</strong> ${UI.formatDate(bill.dueDate)}</div>
              <div style="font-size:13px;"><strong>Department:</strong> ${UI.escapeHtml(bill.department)}</div>
              <div style="font-size:13px;"><strong>Method:</strong> ${UI.escapeHtml(bill.paymentMethod)}</div>
            </div>
          </div>

          <div class="table-responsive" style="border:1px solid var(--border);border-radius:10px;margin-bottom:18px;">
            <table class="data-table compact">
              <thead>
                <tr>
                  <th>Service Description</th>
                  <th style="text-align:center;">Qty</th>
                  <th class="text-right">Unit Price</th>
                  <th class="text-right">Line Total</th>
                </tr>
              </thead>
              <tbody>
                ${bill.items.map(it => `
                  <tr>
                    <td class="fw-bold">${UI.escapeHtml(it.desc)}</td>
                    <td style="text-align:center;">${it.qty}</td>
                    <td class="text-right">${UI.formatCurrency(it.rate)}</td>
                    <td class="text-right fw-bold">${UI.formatCurrency(it.qty * it.rate)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap;">
            <div style="max-width:340px;">
              <div class="detail-label">Notes</div>
              <div class="cell-sub" style="margin-top:4px;font-size:12.5px;">${UI.escapeHtml(bill.notes || 'Thank you for choosing MedCare Hospital.')}</div>
            </div>
            <div class="bill-totals-box" style="margin-left:0;">
              <div class="bill-total-row"><span>Subtotal</span><span>${UI.formatCurrency(t.subtotal)}</span></div>
              <div class="bill-total-row"><span>Discount</span><span>-${UI.formatCurrency(t.discount)}</span></div>
              <div class="bill-total-row"><span>Tax (${t.taxRate}%)</span><span>${UI.formatCurrency(t.tax)}</span></div>
              <div class="bill-total-row grand"><span>Total</span><span>${UI.formatCurrency(t.total)}</span></div>
              <div class="bill-total-row"><span>Amount Paid</span><span class="text-success fw-bold">${UI.formatCurrency(t.paid)}</span></div>
              <div class="bill-total-row"><span>Balance Due</span><span class="fw-bold">${UI.formatCurrency(t.balance)}</span></div>
            </div>
          </div>
        </div>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" id="invCloseBtn">Close</button>
        ${bill.status !== 'Paid' ? `<button type="button" class="btn btn-success" id="invPayBtn">${Icons.get('dollar')} Record Payment</button>` : ''}
        <button type="button" class="btn btn-primary" id="invPrintBtn">${Icons.get('printer')} Print Invoice</button>
      `,
      onMount(dialog) {
        dialog.querySelector('#invCloseBtn').addEventListener('click', UI.closeModal);
        dialog.querySelector('#invPrintBtn').addEventListener('click', UI.printModalSheet);
        dialog.querySelector('#invPayBtn')?.addEventListener('click', () => openPaymentModal(bill.id));
      }
    });
  }

  return { render, openFormModal, openInvoiceModal, openPaymentModal };
})();

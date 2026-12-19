/* ==========================================================================
   MedCare HMS — Patient Management View
   ========================================================================== */

window.PatientsView = (function () {
  const state = {
    search: '',
    status: 'All',
    department: 'All',
    page: 1,
    pageSize: 7
  };

  function getFiltered() {
    const q = state.search.trim().toLowerCase();
    return Store.getPatients().filter(p => {
      const matchesStatus = state.status === 'All' || p.status === state.status;
      const matchesDept = state.department === 'All' || p.department === state.department;
      if (!matchesStatus || !matchesDept) return false;
      if (!q) return true;
      return [p.id, p.name, p.phone, p.email, p.bloodGroup, p.department, p.room]
        .some(val => String(val || '').toLowerCase().includes(q));
    });
  }

  function render(container) {
    const all = Store.getPatients();
    const filtered = getFiltered();
    const totalPages = Math.max(1, Math.ceil(filtered.length / state.pageSize));
    if (state.page > totalPages) state.page = totalPages;
    const start = (state.page - 1) * state.pageSize;
    const pageRows = filtered.slice(start, start + state.pageSize);

    const admittedCount = all.filter(p => p.status === 'Admitted').length;
    const outpatientCount = all.filter(p => p.status === 'Outpatient').length;
    const emergencyCount = all.filter(p => p.status === 'Emergency').length;

    container.innerHTML = `
      <div class="stack-lg view-enter">
        <!-- Mini Summary Strip -->
        <section class="mini-stat-strip">
          <div class="mini-stat">
            <div class="mini-stat-icon stat-icon blue">${Icons.get('users')}</div>
            <div>
              <div class="mini-stat-value">${all.length}</div>
              <div class="mini-stat-label">Total Patients</div>
            </div>
          </div>
          <div class="mini-stat">
            <div class="mini-stat-icon stat-icon indigo">${Icons.get('bed')}</div>
            <div>
              <div class="mini-stat-value">${admittedCount}</div>
              <div class="mini-stat-label">Admitted</div>
            </div>
          </div>
          <div class="mini-stat">
            <div class="mini-stat-icon stat-icon teal">${Icons.get('activity')}</div>
            <div>
              <div class="mini-stat-value">${outpatientCount}</div>
              <div class="mini-stat-label">Outpatient</div>
            </div>
          </div>
          <div class="mini-stat">
            <div class="mini-stat-icon stat-icon rose">${Icons.get('ambulance')}</div>
            <div>
              <div class="mini-stat-value">${emergencyCount}</div>
              <div class="mini-stat-label">Emergency</div>
            </div>
          </div>
        </section>

        <!-- Patients Card -->
        <section class="card">
          <div class="card-header">
            <div class="toolbar-left">
              <div class="input-search">
                ${Icons.get('search')}
                <input type="text" id="patientSearchInput" placeholder="Search by name, ID, phone..." value="${UI.escapeHtml(state.search)}" />
              </div>
              <select class="filter-select" id="patientDeptFilter" aria-label="Filter by department">
                <option value="All">All Departments</option>
                ${UI.deptOptions(state.department)}
              </select>
              <select class="filter-select" id="patientStatusFilter" aria-label="Filter by status">
                <option value="All"${state.status === 'All' ? ' selected' : ''}>All Statuses</option>
                <option value="Admitted"${state.status === 'Admitted' ? ' selected' : ''}>Admitted</option>
                <option value="Outpatient"${state.status === 'Outpatient' ? ' selected' : ''}>Outpatient</option>
                <option value="Emergency"${state.status === 'Emergency' ? ' selected' : ''}>Emergency</option>
                <option value="Discharged"${state.status === 'Discharged' ? ' selected' : ''}>Discharged</option>
              </select>
            </div>
            <div class="toolbar-right">
              <button type="button" class="btn btn-secondary btn-sm" id="exportPatientsBtn">${Icons.get('download')} Export CSV</button>
              <button type="button" class="btn btn-primary btn-sm" id="addPatientBtn">${Icons.get('plus')} Add Patient</button>
            </div>
          </div>

          <div class="table-responsive">
            ${pageRows.length ? `
              <table class="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Patient</th>
                    <th>Age / Gender</th>
                    <th>Blood</th>
                    <th>Department</th>
                    <th>Doctor</th>
                    <th>Status</th>
                    <th class="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${pageRows.map(p => {
                    const doc = Store.getDoctorById(p.doctorId);
                    return `
                      <tr>
                        <td><span class="id-tag">${UI.escapeHtml(p.id)}</span></td>
                        <td>
                          <div class="cell-person">
                            ${UI.renderAvatar(p.name, p.id)}
                            <div>
                              <div class="cell-title">${UI.escapeHtml(p.name)}</div>
                              <div class="cell-sub">${UI.escapeHtml(p.phone)}</div>
                            </div>
                          </div>
                        </td>
                        <td>${UI.escapeHtml(p.age)} yrs &bull; ${UI.escapeHtml(p.gender)}</td>
                        <td><span class="badge badge-info no-dot">${UI.escapeHtml(p.bloodGroup || '—')}</span></td>
                        <td>
                          <div class="cell-title">${UI.escapeHtml(p.department)}</div>
                          <div class="cell-sub">${p.room ? 'Room ' + UI.escapeHtml(p.room) : 'No bed assigned'}</div>
                        </td>
                        <td>${UI.escapeHtml(doc ? doc.name : 'Unassigned')}</td>
                        <td>${UI.statusBadge(p.status)}</td>
                        <td class="text-right">
                          <div class="row-actions">
                            <button type="button" class="action-icon-btn" data-action="view" data-id="${UI.escapeHtml(p.id)}" title="View Details">${Icons.get('eye')}</button>
                            <button type="button" class="action-icon-btn" data-action="edit" data-id="${UI.escapeHtml(p.id)}" title="Edit Patient">${Icons.get('edit')}</button>
                            <button type="button" class="action-icon-btn danger" data-action="delete" data-id="${UI.escapeHtml(p.id)}" title="Delete Patient">${Icons.get('trash')}</button>
                          </div>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            ` : UI.emptyState(
              'users',
              'No patients found',
              state.search || state.status !== 'All' || state.department !== 'All'
                ? 'Try adjusting your search or filter criteria.'
                : 'Start by adding your first patient record.',
              `<button type="button" class="btn btn-primary btn-sm" id="emptyAddPatientBtn">${Icons.get('plus')} Add Patient</button>`
            )}
          </div>

          ${filtered.length ? `
            <div class="table-footer">
              <div>Showing <strong>${start + 1}–${Math.min(start + state.pageSize, filtered.length)}</strong> of <strong>${filtered.length}</strong> patient${filtered.length === 1 ? '' : 's'}</div>
              <div class="pagination">
                <button type="button" class="page-btn" data-page="${state.page - 1}" ${state.page <= 1 ? 'disabled' : ''}>Prev</button>
                ${Array.from({ length: totalPages }, (_, i) => i + 1).map(n => `
                  <button type="button" class="page-btn ${n === state.page ? 'active' : ''}" data-page="${n}">${n}</button>
                `).join('')}
                <button type="button" class="page-btn" data-page="${state.page + 1}" ${state.page >= totalPages ? 'disabled' : ''}>Next</button>
              </div>
            </div>
          ` : ''}
        </section>
      </div>
    `;

    // Bind events
    const searchInput = container.querySelector('#patientSearchInput');
    searchInput?.addEventListener('input', e => {
      state.search = e.target.value;
      state.page = 1;
      const pos = e.target.selectionStart;
      render(container);
      const ref = container.querySelector('#patientSearchInput');
      if (ref) { ref.focus(); ref.setSelectionRange(pos, pos); }
    });

    container.querySelector('#patientDeptFilter')?.addEventListener('change', e => {
      state.department = e.target.value;
      state.page = 1;
      render(container);
    });

    container.querySelector('#patientStatusFilter')?.addEventListener('change', e => {
      state.status = e.target.value;
      state.page = 1;
      render(container);
    });

    container.querySelector('#addPatientBtn')?.addEventListener('click', () => openFormModal());
    container.querySelector('#emptyAddPatientBtn')?.addEventListener('click', () => openFormModal());
    container.querySelector('#exportPatientsBtn')?.addEventListener('click', () => {
      UI.exportCSV(
        'patients_report.csv',
        ['ID', 'Name', 'Age', 'Gender', 'Blood Group', 'Phone', 'Email', 'Department', 'Status', 'Room', 'Admitted Date'],
        filtered.map(p => [p.id, p.name, p.age, p.gender, p.bloodGroup, p.phone, p.email, p.department, p.status, p.room, p.admittedDate])
      );
    });

    container.querySelectorAll('[data-page]').forEach(btn => {
      btn.addEventListener('click', () => {
        const next = parseInt(btn.getAttribute('data-page'), 10);
        if (next >= 1 && next <= totalPages) {
          state.page = next;
          render(container);
        }
      });
    });

    container.querySelectorAll('[data-action]').forEach(btn => {
      const id = btn.getAttribute('data-id');
      const act = btn.getAttribute('data-action');
      btn.addEventListener('click', async () => {
        if (act === 'view') openDetailsModal(id);
        else if (act === 'edit') openFormModal(id);
        else if (act === 'delete') {
          const p = Store.getPatientById(id);
          if (!p) return;
          const ok = await UI.confirm({
            title: 'Delete Patient Record',
            message: `Are you sure you want to permanently remove ${p.name} (${p.id}) and their linked appointments/bills?`,
            confirmText: 'Delete Patient',
            variant: 'danger'
          });
          if (ok) {
            Store.deletePatient(id);
            UI.toast(`Deleted patient ${p.name}`, 'info');
            App.refreshCurrentView();
          }
        }
      });
    });
  }

  function openFormModal(patientId) {
    const existing = patientId ? Store.getPatientById(patientId) : null;
    const isEdit = !!existing;
    const p = existing || {
      name: '', age: '', gender: 'Female', bloodGroup: 'O+', phone: '', email: '',
      address: '', department: 'General Medicine', doctorId: Store.getDoctors()[0]?.id || '',
      status: 'Outpatient', room: '', admittedDate: Store.isoOffset(0),
      emergencyContact: '', allergies: 'None known', notes: ''
    };

    const bloodGroups = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];
    const statuses = ['Outpatient', 'Admitted', 'Emergency', 'Discharged'];

    UI.openModal({
      title: isEdit ? 'Edit Patient Record' : 'Add New Patient',
      subtitle: isEdit ? `Updating profile for ${p.id}` : 'Register a new patient into the hospital system',
      size: 'lg',
      body: `
        <form id="patientForm" class="form-grid">
          <div class="form-group">
            <label class="form-label">Full Name <span class="req">*</span></label>
            <input type="text" name="name" class="form-control" value="${UI.escapeHtml(p.name)}" placeholder="e.g., Sarah Johnson" required />
          </div>
          <div class="form-group">
            <label class="form-label">Phone Number <span class="req">*</span></label>
            <input type="tel" name="phone" class="form-control" value="${UI.escapeHtml(p.phone)}" placeholder="+1 (555) 123-4567" required />
          </div>
          <div class="form-group">
            <label class="form-label">Age <span class="req">*</span></label>
            <input type="number" name="age" class="form-control" min="0" max="120" value="${UI.escapeHtml(p.age)}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Gender</label>
            <select name="gender" class="form-control">
              <option value="Female"${p.gender === 'Female' ? ' selected' : ''}>Female</option>
              <option value="Male"${p.gender === 'Male' ? ' selected' : ''}>Male</option>
              <option value="Other"${p.gender === 'Other' ? ' selected' : ''}>Other</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Email Address</label>
            <input type="email" name="email" class="form-control" value="${UI.escapeHtml(p.email)}" placeholder="patient@email.com" />
          </div>
          <div class="form-group">
            <label class="form-label">Blood Group</label>
            <select name="bloodGroup" class="form-control">
              ${bloodGroups.map(bg => `<option value="${bg}"${p.bloodGroup === bg ? ' selected' : ''}>${bg}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Department</label>
            <select name="department" id="pfDeptSelect" class="form-control">
              ${UI.deptOptions(p.department)}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Assigned Doctor</label>
            <select name="doctorId" id="pfDoctorSelect" class="form-control">
              <option value="">Unassigned</option>
              ${UI.doctorOptions(p.doctorId)}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Status</label>
            <select name="status" class="form-control">
              ${statuses.map(s => `<option value="${s}"${p.status === s ? ' selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Ward / Room Number</label>
            <input type="text" name="room" class="form-control" value="${UI.escapeHtml(p.room)}" placeholder="e.g., CAR-304" />
          </div>
          <div class="form-group">
            <label class="form-label">Admission / Visit Date</label>
            <input type="date" name="admittedDate" class="form-control" value="${UI.escapeHtml(p.admittedDate)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Emergency Contact</label>
            <input type="text" name="emergencyContact" class="form-control" value="${UI.escapeHtml(p.emergencyContact)}" placeholder="Name & phone number" />
          </div>
          <div class="form-group full">
            <label class="form-label">Address</label>
            <input type="text" name="address" class="form-control" value="${UI.escapeHtml(p.address)}" placeholder="Street address, city" />
          </div>
          <div class="form-group full">
            <label class="form-label">Known Allergies</label>
            <input type="text" name="allergies" class="form-control" value="${UI.escapeHtml(p.allergies)}" placeholder="e.g., Penicillin, Peanuts, None known" />
          </div>
          <div class="form-group full">
            <label class="form-label">Clinical Notes</label>
            <textarea name="notes" class="form-control" placeholder="Diagnosis summary, observations, follow-up instructions...">${UI.escapeHtml(p.notes)}</textarea>
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" id="pfCancelBtn">Cancel</button>
        <button type="submit" form="patientForm" class="btn btn-primary">${Icons.get('check')} ${isEdit ? 'Save Changes' : 'Register Patient'}</button>
      `,
      onMount(dialog) {
        dialog.querySelector('#pfCancelBtn').addEventListener('click', UI.closeModal);
        const deptSel = dialog.querySelector('#pfDeptSelect');
        const docSel = dialog.querySelector('#pfDoctorSelect');
        if (!isEdit) {
          deptSel.addEventListener('change', () => {
            docSel.innerHTML = `<option value="">Unassigned</option>${UI.doctorOptions('', deptSel.value)}`;
          });
        }
        dialog.querySelector('#patientForm').addEventListener('submit', e => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const payload = {
            name: fd.get('name').trim(),
            phone: fd.get('phone').trim(),
            age: Number(fd.get('age')) || 0,
            gender: fd.get('gender'),
            email: fd.get('email').trim(),
            bloodGroup: fd.get('bloodGroup'),
            department: fd.get('department'),
            doctorId: fd.get('doctorId'),
            status: fd.get('status'),
            room: fd.get('room').trim(),
            admittedDate: fd.get('admittedDate') || Store.isoOffset(0),
            emergencyContact: fd.get('emergencyContact').trim(),
            address: fd.get('address').trim(),
            allergies: fd.get('allergies').trim() || 'None known',
            notes: fd.get('notes').trim()
          };
          if (!payload.name || !payload.phone) {
            UI.toast('Please fill in required fields.', 'error');
            return;
          }
          if (isEdit) {
            Store.updatePatient(patientId, payload);
            UI.toast(`Updated ${payload.name}'s record`);
          } else {
            Store.addPatient(payload);
            UI.toast(`Registered new patient: ${payload.name}`);
          }
          UI.closeModal();
          App.refreshCurrentView();
        });
      }
    });
  }

  function openDetailsModal(patientId) {
    const p = Store.getPatientById(patientId);
    if (!p) return;
    const doc = Store.getDoctorById(p.doctorId);
    const apts = Store.getAppointments().filter(a => a.patientId === p.id);
    const bills = Store.getBills().filter(b => b.patientId === p.id);

    UI.openModal({
      title: 'Patient Profile',
      subtitle: `Medical Record • ${p.id}`,
      size: 'lg',
      body: `
        <div class="profile-banner">
          ${UI.renderAvatar(p.name, p.id, true)}
          <div class="profile-banner-info">
            <h3 class="profile-banner-name">${UI.escapeHtml(p.name)}</h3>
            <div class="profile-banner-meta">
              <span class="id-tag">${UI.escapeHtml(p.id)}</span>
              ${UI.statusBadge(p.status)}
              <span class="badge badge-info no-dot">Blood: ${UI.escapeHtml(p.bloodGroup || '—')}</span>
            </div>
          </div>
          <div class="flex-center">
            <button type="button" class="btn btn-secondary btn-sm" id="pdBookAptBtn">${Icons.get('calendarPlus')} Book Visit</button>
            <button type="button" class="btn btn-primary btn-sm" id="pdCreateBillBtn">${Icons.get('receipt')} New Bill</button>
          </div>
        </div>

        <div class="detail-grid">
          <div class="detail-item"><div class="detail-label">Age / Gender</div><div class="detail-value">${UI.escapeHtml(p.age)} years &bull; ${UI.escapeHtml(p.gender)}</div></div>
          <div class="detail-item"><div class="detail-label">Phone Number</div><div class="detail-value">${UI.escapeHtml(p.phone || '—')}</div></div>
          <div class="detail-item"><div class="detail-label">Email</div><div class="detail-value">${UI.escapeHtml(p.email || '—')}</div></div>
          <div class="detail-item"><div class="detail-label">Department / Room</div><div class="detail-value">${UI.escapeHtml(p.department)}${p.room ? ' • ' + UI.escapeHtml(p.room) : ''}</div></div>
          <div class="detail-item"><div class="detail-label">Assigned Doctor</div><div class="detail-value">${UI.escapeHtml(doc ? doc.name : 'Unassigned')}</div></div>
          <div class="detail-item"><div class="detail-label">Registered Date</div><div class="detail-value">${UI.formatDate(p.admittedDate)}</div></div>
          <div class="detail-item"><div class="detail-label">Emergency Contact</div><div class="detail-value">${UI.escapeHtml(p.emergencyContact || '—')}</div></div>
          <div class="detail-item"><div class="detail-label">Allergies</div><div class="detail-value" style="color:${p.allergies && p.allergies.toLowerCase() !== 'none known' ? 'var(--danger)' : 'inherit'}">${UI.escapeHtml(p.allergies || 'None known')}</div></div>
          <div class="detail-item full"><div class="detail-label">Address</div><div class="detail-value">${UI.escapeHtml(p.address || '—')}</div></div>
          <div class="detail-item full"><div class="detail-label">Clinical Notes</div><div class="detail-value" style="font-weight:500;">${UI.escapeHtml(p.notes || 'No notes recorded.')}</div></div>
        </div>

        <div class="section-heading"><span>Appointments (${apts.length})</span></div>
        ${apts.length ? `
          <div class="table-responsive" style="border:1px solid var(--border);border-radius:10px;">
            <table class="data-table compact">
              <thead><tr><th>Date</th><th>Doctor</th><th>Type</th><th>Status</th></tr></thead>
              <tbody>
                ${apts.map(a => {
                  const d = Store.getDoctorById(a.doctorId);
                  return `<tr>
                    <td>${UI.formatDate(a.date)} <span class="cell-sub">${UI.formatTime(a.time)}</span></td>
                    <td>${UI.escapeHtml(d ? d.name : '—')}</td>
                    <td>${UI.escapeHtml(a.type || 'Visit')}</td>
                    <td>${UI.statusBadge(a.status)}</td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        ` : '<div class="cell-sub">No appointments recorded for this patient.</div>'}

        <div class="section-heading"><span>Billing History (${bills.length})</span></div>
        ${bills.length ? `
          <div class="table-responsive" style="border:1px solid var(--border);border-radius:10px;">
            <table class="data-table compact">
              <thead><tr><th>Invoice</th><th>Date</th><th>Total</th><th>Paid</th><th>Status</th></tr></thead>
              <tbody>
                ${bills.map(b => {
                  const t = Store.calcBillTotals(b);
                  return `<tr>
                    <td><span class="id-tag">${UI.escapeHtml(b.id)}</span></td>
                    <td>${UI.formatDate(b.date)}</td>
                    <td class="fw-bold">${UI.formatCurrency(t.total)}</td>
                    <td>${UI.formatCurrency(t.paid)}</td>
                    <td>${UI.statusBadge(b.status)}</td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        ` : '<div class="cell-sub">No invoices issued for this patient yet.</div>'}
      `,
      footer: `
        <button type="button" class="btn btn-secondary" id="pdCloseBtn">Close</button>
        <button type="button" class="btn btn-primary" id="pdEditBtn">${Icons.get('edit')} Edit Patient</button>
      `,
      onMount(dialog) {
        dialog.querySelector('#pdCloseBtn').addEventListener('click', UI.closeModal);
        dialog.querySelector('#pdEditBtn').addEventListener('click', () => openFormModal(p.id));
        dialog.querySelector('#pdBookAptBtn').addEventListener('click', () => AppointmentsView.openFormModal(null, { patientId: p.id, department: p.department, doctorId: p.doctorId }));
        dialog.querySelector('#pdCreateBillBtn').addEventListener('click', () => BillingView.openFormModal(null, { patientId: p.id, department: p.department }));
      }
    });
  }

  return { render, openFormModal, openDetailsModal };
})();

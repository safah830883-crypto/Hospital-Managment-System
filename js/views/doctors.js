/* ==========================================================================
   MedCare HMS — Doctor Management View
   ========================================================================== */

window.DoctorsView = (function () {
  const state = {
    search: '',
    department: 'All',
    status: 'All',
    viewMode: 'grid'
  };

  function getFiltered() {
    const q = state.search.trim().toLowerCase();
    return Store.getDoctors().filter(d => {
      const mDept = state.department === 'All' || d.department === state.department;
      const mStatus = state.status === 'All' || d.status === state.status;
      if (!mDept || !mStatus) return false;
      if (!q) return true;
      return [d.id, d.name, d.specialization, d.department, d.email, d.phone, d.license]
        .some(val => String(val || '').toLowerCase().includes(q));
    });
  }

  function render(container) {
    const all = Store.getDoctors();
    const filtered = getFiltered();
    const availableCount = all.filter(d => d.status === 'Available').length;
    const consultCount = all.filter(d => d.status === 'In Consultation').length;
    const leaveCount = all.filter(d => d.status === 'On Leave').length;

    container.innerHTML = `
      <div class="stack-lg view-enter">
        <!-- Mini Summary Strip -->
        <section class="mini-stat-strip">
          <div class="mini-stat">
            <div class="mini-stat-icon stat-icon blue">${Icons.get('stethoscope')}</div>
            <div>
              <div class="mini-stat-value">${all.length}</div>
              <div class="mini-stat-label">Total Doctors</div>
            </div>
          </div>
          <div class="mini-stat">
            <div class="mini-stat-icon stat-icon emerald">${Icons.get('checkCircle')}</div>
            <div>
              <div class="mini-stat-value">${availableCount}</div>
              <div class="mini-stat-label">Available Now</div>
            </div>
          </div>
          <div class="mini-stat">
            <div class="mini-stat-icon stat-icon indigo">${Icons.get('clock')}</div>
            <div>
              <div class="mini-stat-value">${consultCount}</div>
              <div class="mini-stat-label">In Consultation</div>
            </div>
          </div>
          <div class="mini-stat">
            <div class="mini-stat-icon stat-icon amber">${Icons.get('calendar')}</div>
            <div>
              <div class="mini-stat-value">${leaveCount}</div>
              <div class="mini-stat-label">On Leave</div>
            </div>
          </div>
        </section>

        <!-- Controls Bar -->
        <div class="card">
          <div class="card-header" style="border-bottom:0;">
            <div class="toolbar-left">
              <div class="input-search">
                ${Icons.get('search')}
                <input type="text" id="doctorSearchInput" placeholder="Search doctor or specialization..." value="${UI.escapeHtml(state.search)}" />
              </div>
              <select class="filter-select" id="doctorDeptFilter">
                <option value="All">All Departments</option>
                ${UI.deptOptions(state.department)}
              </select>
              <select class="filter-select" id="doctorStatusFilter">
                <option value="All"${state.status === 'All' ? ' selected' : ''}>All Statuses</option>
                <option value="Available"${state.status === 'Available' ? ' selected' : ''}>Available</option>
                <option value="In Consultation"${state.status === 'In Consultation' ? ' selected' : ''}>In Consultation</option>
                <option value="On Leave"${state.status === 'On Leave' ? ' selected' : ''}>On Leave</option>
              </select>
            </div>
            <div class="toolbar-right">
              <div class="view-toggle" role="group" aria-label="View mode">
                <button type="button" class="${state.viewMode === 'grid' ? 'active' : ''}" data-mode="grid" title="Card View">${Icons.get('grid')}</button>
                <button type="button" class="${state.viewMode === 'table' ? 'active' : ''}" data-mode="table" title="Table View">${Icons.get('list')}</button>
              </div>
              <button type="button" class="btn btn-primary btn-sm" id="addDoctorBtn">${Icons.get('plus')} Add Doctor</button>
            </div>
          </div>
        </div>

        <!-- Doctor Grid or Table -->
        ${filtered.length ? (
          state.viewMode === 'grid' ? renderGrid(filtered) : renderTable(filtered)
        ) : `
          <div class="card">
            ${UI.emptyState(
              'stethoscope',
              'No doctors found',
              'Try modifying your search or add a new doctor profile.',
              `<button type="button" class="btn btn-primary btn-sm" id="emptyAddDoctorBtn">${Icons.get('plus')} Add Doctor</button>`
            )}
          </div>
        `}
      </div>
    `;

    // Events
    const sInput = container.querySelector('#doctorSearchInput');
    sInput?.addEventListener('input', e => {
      state.search = e.target.value;
      const pos = e.target.selectionStart;
      render(container);
      const ref = container.querySelector('#doctorSearchInput');
      if (ref) { ref.focus(); ref.setSelectionRange(pos, pos); }
    });
    container.querySelector('#doctorDeptFilter')?.addEventListener('change', e => {
      state.department = e.target.value;
      render(container);
    });
    container.querySelector('#doctorStatusFilter')?.addEventListener('change', e => {
      state.status = e.target.value;
      render(container);
    });
    container.querySelectorAll('[data-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.viewMode = btn.getAttribute('data-mode');
        render(container);
      });
    });
    container.querySelector('#addDoctorBtn')?.addEventListener('click', () => openFormModal());
    container.querySelector('#emptyAddDoctorBtn')?.addEventListener('click', () => openFormModal());

    container.querySelectorAll('[data-action]').forEach(btn => {
      const id = btn.getAttribute('data-id');
      const act = btn.getAttribute('data-action');
      btn.addEventListener('click', async () => {
        if (act === 'view') openProfileModal(id);
        else if (act === 'edit') openFormModal(id);
        else if (act === 'delete') {
          const d = Store.getDoctorById(id);
          if (!d) return;
          const ok = await UI.confirm({
            title: 'Remove Doctor Profile',
            message: `Remove ${d.name} (${d.specialization}) from the hospital directory?`,
            confirmText: 'Remove Doctor',
            variant: 'danger'
          });
          if (ok) {
            Store.deleteDoctor(id);
            UI.toast(`Removed ${d.name}`, 'info');
            App.refreshCurrentView();
          }
        }
      });
    });
  }

  function renderGrid(doctors) {
    return `
      <section class="grid-3">
        ${doctors.map(d => {
          const patientCount = Store.getPatients().filter(p => p.doctorId === d.id).length;
          const aptCount = Store.getAppointments().filter(a => a.doctorId === d.id && a.status !== 'Cancelled').length;
          return `
            <article class="doctor-card">
              <div class="doctor-card-head">
                ${UI.renderAvatar(d.name, d.id, true)}
                <div style="min-width:0;flex:1;">
                  <h3 class="doctor-card-name">${UI.escapeHtml(d.name)}</h3>
                  <div class="doctor-card-spec">${UI.escapeHtml(d.specialization)}</div>
                  <div style="margin-top:6px;">${UI.statusBadge(d.status)}</div>
                </div>
              </div>

              <div class="doctor-meta-list">
                <div class="doctor-meta-item">${Icons.get('building')}<span>${UI.escapeHtml(d.department)} &bull; ${UI.escapeHtml(d.room || 'TBD')}</span></div>
                <div class="doctor-meta-item">${Icons.get('clock')}<span>${UI.escapeHtml(d.schedule || 'Mon - Fri')}</span></div>
                <div class="doctor-meta-item">${Icons.get('phone')}<span>${UI.escapeHtml(d.phone)}</span></div>
              </div>

              <div class="doctor-card-stats">
                <div class="doc-stat-box">
                  <div class="doc-stat-val">${UI.escapeHtml(d.experience)}y</div>
                  <div class="doc-stat-lbl">Exp.</div>
                </div>
                <div class="doc-stat-box">
                  <div class="doc-stat-val">${patientCount}</div>
                  <div class="doc-stat-lbl">Patients</div>
                </div>
                <div class="doc-stat-box">
                  <div class="doc-stat-val">${aptCount}</div>
                  <div class="doc-stat-lbl">Visits</div>
                </div>
              </div>

              <div class="doctor-card-actions">
                <button type="button" class="btn btn-soft btn-sm" style="flex:1;" data-action="view" data-id="${UI.escapeHtml(d.id)}">${Icons.get('eye')} Profile</button>
                <button type="button" class="action-icon-btn" style="border:1px solid var(--border);height:34px;width:34px;" data-action="edit" data-id="${UI.escapeHtml(d.id)}" title="Edit">${Icons.get('edit')}</button>
                <button type="button" class="action-icon-btn danger" style="border:1px solid var(--border);height:34px;width:34px;" data-action="delete" data-id="${UI.escapeHtml(d.id)}" title="Delete">${Icons.get('trash')}</button>
              </div>
            </article>
          `;
        }).join('')}
      </section>
    `;
  }

  function renderTable(doctors) {
    return `
      <section class="card">
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Specialization</th>
                <th>Department</th>
                <th>Experience</th>
                <th>Consult Fee</th>
                <th>Status</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${doctors.map(d => `
                <tr>
                  <td>
                    <div class="cell-person">
                      ${UI.renderAvatar(d.name, d.id)}
                      <div>
                        <div class="cell-title">${UI.escapeHtml(d.name)}</div>
                        <div class="cell-sub">${UI.escapeHtml(d.email)}</div>
                      </div>
                    </div>
                  </td>
                  <td><span class="badge badge-info no-dot">${UI.escapeHtml(d.specialization)}</span></td>
                  <td>${UI.escapeHtml(d.department)}</td>
                  <td>${UI.escapeHtml(d.experience)} yrs</td>
                  <td class="fw-bold">${UI.formatCurrency(d.fee)}</td>
                  <td>${UI.statusBadge(d.status)}</td>
                  <td class="text-right">
                    <div class="row-actions">
                      <button type="button" class="action-icon-btn" data-action="view" data-id="${UI.escapeHtml(d.id)}" title="View Profile">${Icons.get('eye')}</button>
                      <button type="button" class="action-icon-btn" data-action="edit" data-id="${UI.escapeHtml(d.id)}" title="Edit Doctor">${Icons.get('edit')}</button>
                      <button type="button" class="action-icon-btn danger" data-action="delete" data-id="${UI.escapeHtml(d.id)}" title="Delete Doctor">${Icons.get('trash')}</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function openFormModal(doctorId) {
    const existing = doctorId ? Store.getDoctorById(doctorId) : null;
    const isEdit = !!existing;
    const d = existing || {
      name: '', specialization: '', department: 'Cardiology', phone: '', email: '',
      experience: 5, fee: 180, status: 'Available', schedule: 'Mon - Fri, 09:00 - 17:00',
      room: '', license: '', bio: ''
    };

    UI.openModal({
      title: isEdit ? 'Edit Doctor Profile' : 'Add New Doctor',
      subtitle: isEdit ? `Updating ${d.name} (${d.id})` : 'Add a physician and specialization to the hospital directory',
      size: 'lg',
      body: `
        <form id="doctorForm" class="form-grid">
          <div class="form-group">
            <label class="form-label">Full Name <span class="req">*</span></label>
            <input type="text" name="name" class="form-control" value="${UI.escapeHtml(d.name)}" placeholder="e.g., Dr. Elena Vance" required />
          </div>
          <div class="form-group">
            <label class="form-label">Specialization <span class="req">*</span></label>
            <input type="text" name="specialization" class="form-control" value="${UI.escapeHtml(d.specialization)}" placeholder="e.g., Interventional Cardiology" required />
          </div>
          <div class="form-group">
            <label class="form-label">Department</label>
            <select name="department" class="form-control">${UI.deptOptions(d.department)}</select>
          </div>
          <div class="form-group">
            <label class="form-label">Availability Status</label>
            <select name="status" class="form-control">
              <option value="Available"${d.status === 'Available' ? ' selected' : ''}>Available</option>
              <option value="In Consultation"${d.status === 'In Consultation' ? ' selected' : ''}>In Consultation</option>
              <option value="On Leave"${d.status === 'On Leave' ? ' selected' : ''}>On Leave</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Phone Number <span class="req">*</span></label>
            <input type="tel" name="phone" class="form-control" value="${UI.escapeHtml(d.phone)}" placeholder="+1 (555) 310-0000" required />
          </div>
          <div class="form-group">
            <label class="form-label">Email Address</label>
            <input type="email" name="email" class="form-control" value="${UI.escapeHtml(d.email)}" placeholder="doctor@medcare.hms" />
          </div>
          <div class="form-group">
            <label class="form-label">Years of Experience</label>
            <input type="number" name="experience" min="0" max="60" class="form-control" value="${UI.escapeHtml(d.experience)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Consultation Fee ($)</label>
            <input type="number" name="fee" min="0" step="5" class="form-control" value="${UI.escapeHtml(d.fee)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Clinic Suite / Room</label>
            <input type="text" name="room" class="form-control" value="${UI.escapeHtml(d.room)}" placeholder="e.g., Suite 305" />
          </div>
          <div class="form-group">
            <label class="form-label">Medical License No.</label>
            <input type="text" name="license" class="form-control" value="${UI.escapeHtml(d.license)}" placeholder="e.g., MD-CAR-12345" />
          </div>
          <div class="form-group full">
            <label class="form-label">Working Schedule</label>
            <input type="text" name="schedule" class="form-control" value="${UI.escapeHtml(d.schedule)}" placeholder="Mon - Fri, 09:00 - 17:00" />
          </div>
          <div class="form-group full">
            <label class="form-label">Professional Bio</label>
            <textarea name="bio" class="form-control" placeholder="Short biography, credentials, and clinical focus...">${UI.escapeHtml(d.bio)}</textarea>
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" id="dfCancelBtn">Cancel</button>
        <button type="submit" form="doctorForm" class="btn btn-primary">${Icons.get('check')} ${isEdit ? 'Save Changes' : 'Add Doctor'}</button>
      `,
      onMount(dialog) {
        dialog.querySelector('#dfCancelBtn').addEventListener('click', UI.closeModal);
        dialog.querySelector('#doctorForm').addEventListener('submit', e => {
          e.preventDefault();
          const fd = new FormData(e.target);
          let name = fd.get('name').trim();
          if (name && !/^dr\./i.test(name)) name = 'Dr. ' + name;
          const payload = {
            name,
            specialization: fd.get('specialization').trim(),
            department: fd.get('department'),
            status: fd.get('status'),
            phone: fd.get('phone').trim(),
            email: fd.get('email').trim(),
            experience: Number(fd.get('experience')) || 0,
            fee: Number(fd.get('fee')) || 0,
            room: fd.get('room').trim(),
            license: fd.get('license').trim(),
            schedule: fd.get('schedule').trim(),
            bio: fd.get('bio').trim()
          };
          if (!payload.name || !payload.specialization) {
            UI.toast('Please fill in required fields.', 'error');
            return;
          }
          if (isEdit) {
            Store.updateDoctor(doctorId, payload);
            UI.toast(`Updated ${payload.name}`);
          } else {
            Store.addDoctor(payload);
            UI.toast(`Added ${payload.name} to ${payload.department}`);
          }
          UI.closeModal();
          App.refreshCurrentView();
        });
      }
    });
  }

  function openProfileModal(doctorId) {
    const d = Store.getDoctorById(doctorId);
    if (!d) return;
    const apts = Store.getAppointments().filter(a => a.doctorId === d.id);
    const pts = Store.getPatients().filter(p => p.doctorId === d.id);

    UI.openModal({
      title: 'Doctor Profile',
      subtitle: `${d.department} • ${d.id}`,
      size: 'lg',
      body: `
        <div class="profile-banner">
          ${UI.renderAvatar(d.name, d.id, true)}
          <div class="profile-banner-info">
            <h3 class="profile-banner-name">${UI.escapeHtml(d.name)}</h3>
            <div style="font-size:13.5px;font-weight:700;color:var(--primary);margin-top:2px;">${UI.escapeHtml(d.specialization)}</div>
            <div class="profile-banner-meta">
              <span class="id-tag">${UI.escapeHtml(d.id)}</span>
              ${UI.statusBadge(d.status)}
              <span class="badge badge-info no-dot">${UI.escapeHtml(d.experience)} Years Exp.</span>
            </div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="docBookAptBtn">${Icons.get('calendarPlus')} Book Appointment</button>
        </div>

        <div class="detail-grid">
          <div class="detail-item"><div class="detail-label">Department</div><div class="detail-value">${UI.escapeHtml(d.department)}</div></div>
          <div class="detail-item"><div class="detail-label">Consultation Fee</div><div class="detail-value">${UI.formatCurrency(d.fee)}</div></div>
          <div class="detail-item"><div class="detail-label">Phone</div><div class="detail-value">${UI.escapeHtml(d.phone)}</div></div>
          <div class="detail-item"><div class="detail-label">Email</div><div class="detail-value">${UI.escapeHtml(d.email || '—')}</div></div>
          <div class="detail-item"><div class="detail-label">Clinic Suite</div><div class="detail-value">${UI.escapeHtml(d.room || '—')}</div></div>
          <div class="detail-item"><div class="detail-label">License Number</div><div class="detail-value mono">${UI.escapeHtml(d.license || '—')}</div></div>
          <div class="detail-item full"><div class="detail-label">Schedule</div><div class="detail-value">${UI.escapeHtml(d.schedule || '—')}</div></div>
          <div class="detail-item full"><div class="detail-label">Biography</div><div class="detail-value" style="font-weight:500;">${UI.escapeHtml(d.bio || 'No biography available.')}</div></div>
        </div>

        <div class="section-heading"><span>Assigned Patients (${pts.length}) &bull; Appointments (${apts.length})</span></div>
        ${apts.length ? `
          <div class="table-responsive" style="border:1px solid var(--border);border-radius:10px;">
            <table class="data-table compact">
              <thead><tr><th>Date</th><th>Patient</th><th>Reason</th><th>Status</th></tr></thead>
              <tbody>
                ${apts.slice(0, 6).map(a => {
                  const p = Store.getPatientById(a.patientId);
                  return `<tr>
                    <td>${UI.formatDate(a.date)} <span class="cell-sub">${UI.formatTime(a.time)}</span></td>
                    <td class="fw-bold">${UI.escapeHtml(p ? p.name : 'Unknown')}</td>
                    <td>${UI.escapeHtml(a.reason || a.type || 'Consultation')}</td>
                    <td>${UI.statusBadge(a.status)}</td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        ` : '<div class="cell-sub">No appointments scheduled for this doctor yet.</div>'}
      `,
      footer: `
        <button type="button" class="btn btn-secondary" id="docCloseBtn">Close</button>
        <button type="button" class="btn btn-primary" id="docEditBtn">${Icons.get('edit')} Edit Profile</button>
      `,
      onMount(dialog) {
        dialog.querySelector('#docCloseBtn').addEventListener('click', UI.closeModal);
        dialog.querySelector('#docEditBtn').addEventListener('click', () => openFormModal(d.id));
        dialog.querySelector('#docBookAptBtn').addEventListener('click', () => AppointmentsView.openFormModal(null, { doctorId: d.id, department: d.department }));
      }
    });
  }

  return { render, openFormModal, openProfileModal };
})();

/* ==========================================================================
   MedCare HMS — Appointment Management View
   ========================================================================== */

window.AppointmentsView = (function () {
  const state = {
    search: '',
    status: 'All',
    department: 'All',
    date: ''
  };

  function getFiltered() {
    const q = state.search.trim().toLowerCase();
    return Store.getAppointments()
      .filter(a => {
        const mStatus = state.status === 'All' || a.status === state.status;
        const mDept = state.department === 'All' || a.department === state.department;
        const mDate = !state.date || a.date === state.date;
        if (!mStatus || !mDept || !mDate) return false;
        if (!q) return true;
        const p = Store.getPatientById(a.patientId);
        const d = Store.getDoctorById(a.doctorId);
        return [a.id, p?.name, d?.name, a.department, a.type, a.reason]
          .some(val => String(val || '').toLowerCase().includes(q));
      })
      .sort((a, b) => (b.date + ' ' + b.time).localeCompare(a.date + ' ' + a.time));
  }

  function render(container) {
    const all = Store.getAppointments();
    const filtered = getFiltered();
    const scheduled = all.filter(a => a.status === 'Scheduled').length;
    const confirmed = all.filter(a => a.status === 'Confirmed').length;
    const completed = all.filter(a => a.status === 'Completed').length;
    const cancelled = all.filter(a => a.status === 'Cancelled').length;

    container.innerHTML = `
      <div class="stack-lg view-enter">
        <!-- Mini Summary Strip -->
        <section class="mini-stat-strip">
          <div class="mini-stat">
            <div class="mini-stat-icon stat-icon blue">${Icons.get('calendar')}</div>
            <div><div class="mini-stat-value">${scheduled}</div><div class="mini-stat-label">Scheduled</div></div>
          </div>
          <div class="mini-stat">
            <div class="mini-stat-icon stat-icon teal">${Icons.get('clock')}</div>
            <div><div class="mini-stat-value">${confirmed}</div><div class="mini-stat-label">Confirmed</div></div>
          </div>
          <div class="mini-stat">
            <div class="mini-stat-icon stat-icon emerald">${Icons.get('checkCircle')}</div>
            <div><div class="mini-stat-value">${completed}</div><div class="mini-stat-label">Completed</div></div>
          </div>
          <div class="mini-stat">
            <div class="mini-stat-icon stat-icon rose">${Icons.get('xCircle')}</div>
            <div><div class="mini-stat-value">${cancelled}</div><div class="mini-stat-label">Cancelled</div></div>
          </div>
        </section>

        <section class="card">
          <div class="card-header">
            <div class="toolbar-left">
              <div class="input-search">
                ${Icons.get('search')}
                <input type="text" id="aptSearchInput" placeholder="Search patient, doctor, ID..." value="${UI.escapeHtml(state.search)}" />
              </div>
              <select class="filter-select" id="aptDeptFilter">
                <option value="All">All Departments</option>
                ${UI.deptOptions(state.department)}
              </select>
              <select class="filter-select" id="aptStatusFilter">
                <option value="All"${state.status === 'All' ? ' selected' : ''}>All Statuses</option>
                <option value="Scheduled"${state.status === 'Scheduled' ? ' selected' : ''}>Scheduled</option>
                <option value="Confirmed"${state.status === 'Confirmed' ? ' selected' : ''}>Confirmed</option>
                <option value="Completed"${state.status === 'Completed' ? ' selected' : ''}>Completed</option>
                <option value="Cancelled"${state.status === 'Cancelled' ? ' selected' : ''}>Cancelled</option>
              </select>
              <input type="date" id="aptDateFilter" class="form-control" style="width:auto;height:38px;" value="${UI.escapeHtml(state.date)}" aria-label="Filter by date" />
              ${state.date ? `<button type="button" class="link-btn" id="aptClearDateBtn">Clear</button>` : ''}
            </div>
            <div class="toolbar-right">
              <button type="button" class="btn btn-secondary btn-sm" id="exportAptsBtn">${Icons.get('download')} Export CSV</button>
              <button type="button" class="btn btn-primary btn-sm" id="bookAptBtn">${Icons.get('calendarPlus')} Book Appointment</button>
            </div>
          </div>

          <div class="table-responsive">
            ${filtered.length ? `
              <table class="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Department</th>
                    <th>Date &amp; Time</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th class="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${filtered.map(a => {
                    const p = Store.getPatientById(a.patientId);
                    const d = Store.getDoctorById(a.doctorId);
                    const isToday = a.date === Store.isoOffset(0);
                    return `
                      <tr>
                        <td><span class="id-tag">${UI.escapeHtml(a.id)}</span></td>
                        <td>
                          <div class="cell-title">${UI.escapeHtml(p ? p.name : 'Unknown Patient')}</div>
                          <div class="cell-sub">${UI.escapeHtml(p ? p.phone : '')}</div>
                        </td>
                        <td>
                          <div class="cell-title">${UI.escapeHtml(d ? d.name : 'Unassigned')}</div>
                          <div class="cell-sub">${UI.escapeHtml(d ? d.specialization : '')}</div>
                        </td>
                        <td>${UI.escapeHtml(a.department)}</td>
                        <td>
                          <div class="cell-title">${UI.formatDate(a.date)} ${isToday ? '<span class="badge badge-info no-dot" style="padding:1px 6px;font-size:10px;">Today</span>' : ''}</div>
                          <div class="cell-sub">${UI.formatTime(a.time)}</div>
                        </td>
                        <td>${UI.escapeHtml(a.type || 'Consultation')}</td>
                        <td>${UI.statusBadge(a.status)}</td>
                        <td class="text-right">
                          <div class="row-actions">
                            <button type="button" class="action-icon-btn" data-action="view" data-id="${UI.escapeHtml(a.id)}" title="View Details">${Icons.get('eye')}</button>
                            ${a.status !== 'Completed' && a.status !== 'Cancelled' ? `
                              <button type="button" class="action-icon-btn success" data-action="complete" data-id="${UI.escapeHtml(a.id)}" title="Mark Completed">${Icons.get('check')}</button>
                            ` : ''}
                            <button type="button" class="action-icon-btn" data-action="edit" data-id="${UI.escapeHtml(a.id)}" title="Edit Appointment">${Icons.get('edit')}</button>
                            ${a.status !== 'Cancelled' && a.status !== 'Completed' ? `
                              <button type="button" class="action-icon-btn warning" data-action="cancel" data-id="${UI.escapeHtml(a.id)}" title="Cancel Appointment">${Icons.get('xCircle')}</button>
                            ` : `
                              <button type="button" class="action-icon-btn danger" data-action="delete" data-id="${UI.escapeHtml(a.id)}" title="Delete">${Icons.get('trash')}</button>
                            `}
                          </div>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            ` : UI.emptyState(
              'calendar',
              'No appointments found',
              'No visits match your current filters. Book a new appointment to get started.',
              `<button type="button" class="btn btn-primary btn-sm" id="emptyBookAptBtn">${Icons.get('calendarPlus')} Book Appointment</button>`
            )}
          </div>
        </section>
      </div>
    `;

    // Bind events
    const sInput = container.querySelector('#aptSearchInput');
    sInput?.addEventListener('input', e => {
      state.search = e.target.value;
      const pos = e.target.selectionStart;
      render(container);
      const ref = container.querySelector('#aptSearchInput');
      if (ref) { ref.focus(); ref.setSelectionRange(pos, pos); }
    });
    container.querySelector('#aptDeptFilter')?.addEventListener('change', e => { state.department = e.target.value; render(container); });
    container.querySelector('#aptStatusFilter')?.addEventListener('change', e => { state.status = e.target.value; render(container); });
    container.querySelector('#aptDateFilter')?.addEventListener('change', e => { state.date = e.target.value; render(container); });
    container.querySelector('#aptClearDateBtn')?.addEventListener('click', () => { state.date = ''; render(container); });
    container.querySelector('#bookAptBtn')?.addEventListener('click', () => openFormModal());
    container.querySelector('#emptyBookAptBtn')?.addEventListener('click', () => openFormModal());

    container.querySelector('#exportAptsBtn')?.addEventListener('click', () => {
      UI.exportCSV(
        'appointments_report.csv',
        ['ID', 'Patient', 'Doctor', 'Department', 'Date', 'Time', 'Type', 'Status', 'Reason'],
        filtered.map(a => [
          a.id,
          Store.getPatientById(a.patientId)?.name || '',
          Store.getDoctorById(a.doctorId)?.name || '',
          a.department, a.date, a.time, a.type, a.status, a.reason
        ])
      );
    });

    container.querySelectorAll('[data-action]').forEach(btn => {
      const id = btn.getAttribute('data-id');
      const act = btn.getAttribute('data-action');
      btn.addEventListener('click', async () => {
        if (act === 'view') openDetailsModal(id);
        else if (act === 'edit') openFormModal(id);
        else if (act === 'complete') {
          Store.updateAppointment(id, { status: 'Completed' });
          UI.toast('Appointment marked as completed');
          App.refreshCurrentView();
        } else if (act === 'cancel') {
          const ok = await UI.confirm({
            title: 'Cancel Appointment',
            message: `Mark appointment ${id} as Cancelled? You can still view or re-open it later.`,
            confirmText: 'Cancel Appointment',
            variant: 'warning'
          });
          if (ok) {
            Store.updateAppointment(id, { status: 'Cancelled' });
            UI.toast(`Appointment ${id} cancelled`, 'warning');
            App.refreshCurrentView();
          }
        } else if (act === 'delete') {
          const ok = await UI.confirm({
            title: 'Delete Appointment',
            message: `Permanently delete appointment ${id}?`,
            confirmText: 'Delete',
            variant: 'danger'
          });
          if (ok) {
            Store.deleteAppointment(id);
            UI.toast(`Deleted appointment ${id}`, 'info');
            App.refreshCurrentView();
          }
        }
      });
    });
  }

  function openFormModal(aptId, prefill) {
    const existing = aptId ? Store.getAppointmentById(aptId) : null;
    const isEdit = !!existing;
    const patients = Store.getPatients();
    if (!patients.length) {
      UI.toast('Please add at least one patient before booking an appointment.', 'warning');
      return;
    }

    const a = existing || {
      patientId: prefill?.patientId || patients[0]?.id || '',
      doctorId: prefill?.doctorId || Store.getDoctors()[0]?.id || '',
      department: prefill?.department || Store.getDoctors()[0]?.department || 'General Medicine',
      date: Store.isoOffset(0),
      time: '10:00',
      type: 'Consultation',
      status: 'Scheduled',
      reason: ''
    };

    const types = ['Consultation', 'Follow-up', 'Checkup', 'Lab Review', 'Annual Exam', 'Emergency'];

    UI.openModal({
      title: isEdit ? 'Edit Appointment' : 'Book New Appointment',
      subtitle: isEdit ? `Updating appointment ${a.id}` : 'Schedule a visit between a patient and physician',
      body: `
        <form id="aptForm" class="form-grid">
          <div class="form-group full" id="aptConflictAlert" hidden></div>
          <div class="form-group">
            <label class="form-label">Patient <span class="req">*</span></label>
            <select name="patientId" class="form-control" required>${UI.patientOptions(a.patientId)}</select>
          </div>
          <div class="form-group">
            <label class="form-label">Department</label>
            <select name="department" id="afDeptSelect" class="form-control">${UI.deptOptions(a.department)}</select>
          </div>
          <div class="form-group full">
            <label class="form-label">Doctor <span class="req">*</span></label>
            <select name="doctorId" id="afDoctorSelect" class="form-control" required>${UI.doctorOptions(a.doctorId)}</select>
          </div>
          <div class="form-group">
            <label class="form-label">Date <span class="req">*</span></label>
            <input type="date" name="date" id="afDate" class="form-control" value="${UI.escapeHtml(a.date)}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Time <span class="req">*</span></label>
            <input type="time" name="time" id="afTime" class="form-control" value="${UI.escapeHtml(a.time)}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Visit Type</label>
            <select name="type" class="form-control">
              ${types.map(t => `<option value="${t}"${a.type === t ? ' selected' : ''}>${t}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Status</label>
            <select name="status" class="form-control">
              <option value="Scheduled"${a.status === 'Scheduled' ? ' selected' : ''}>Scheduled</option>
              <option value="Confirmed"${a.status === 'Confirmed' ? ' selected' : ''}>Confirmed</option>
              <option value="Completed"${a.status === 'Completed' ? ' selected' : ''}>Completed</option>
              <option value="Cancelled"${a.status === 'Cancelled' ? ' selected' : ''}>Cancelled</option>
            </select>
          </div>
          <div class="form-group full">
            <label class="form-label">Reason / Notes</label>
            <textarea name="reason" class="form-control" placeholder="Symptoms, follow-up purpose, or special instructions...">${UI.escapeHtml(a.reason)}</textarea>
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" id="afCancelBtn">Cancel</button>
        <button type="submit" form="aptForm" class="btn btn-primary">${Icons.get('check')} ${isEdit ? 'Save Changes' : 'Book Appointment'}</button>
      `,
      onMount(dialog) {
        dialog.querySelector('#afCancelBtn').addEventListener('click', UI.closeModal);
        const deptSel = dialog.querySelector('#afDeptSelect');
        const docSel = dialog.querySelector('#afDoctorSelect');
        const dateIn = dialog.querySelector('#afDate');
        const timeIn = dialog.querySelector('#afTime');
        const alertBox = dialog.querySelector('#aptConflictAlert');

        function checkConflict() {
          const docId = docSel.value;
          const dt = dateIn.value;
          const tm = timeIn.value;
          const conflict = Store.getAppointments().find(x =>
            x.id !== aptId && x.status !== 'Cancelled' &&
            x.doctorId === docId && x.date === dt && x.time === tm
          );
          if (conflict) {
            alertBox.hidden = false;
            alertBox.innerHTML = `<div class="form-alert warning">${Icons.get('alertTriangle')}<span>This doctor already has an appointment at ${UI.formatTime(tm)} on ${UI.formatDate(dt)}.</span></div>`;
          } else {
            alertBox.hidden = true;
          }
        }

        docSel.addEventListener('change', () => {
          const doc = Store.getDoctorById(docSel.value);
          if (doc) deptSel.value = doc.department;
          checkConflict();
        });
        dateIn.addEventListener('change', checkConflict);
        timeIn.addEventListener('change', checkConflict);
        checkConflict();

        dialog.querySelector('#aptForm').addEventListener('submit', e => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const payload = {
            patientId: fd.get('patientId'),
            doctorId: fd.get('doctorId'),
            department: fd.get('department'),
            date: fd.get('date'),
            time: fd.get('time'),
            type: fd.get('type'),
            status: fd.get('status'),
            reason: fd.get('reason').trim()
          };
          if (isEdit) {
            Store.updateAppointment(aptId, payload);
            UI.toast(`Updated appointment ${aptId}`);
          } else {
            Store.addAppointment(payload);
            UI.toast('Appointment booked successfully');
          }
          UI.closeModal();
          App.refreshCurrentView();
        });
      }
    });
  }

  function openDetailsModal(aptId) {
    const a = Store.getAppointmentById(aptId);
    if (!a) return;
    const p = Store.getPatientById(a.patientId);
    const d = Store.getDoctorById(a.doctorId);

    UI.openModal({
      title: 'Appointment Details',
      subtitle: `${a.id} • ${UI.formatDate(a.date)} at ${UI.formatTime(a.time)}`,
      body: `
        <div class="detail-grid">
          <div class="detail-item"><div class="detail-label">Patient</div><div class="detail-value">${UI.escapeHtml(p ? p.name : 'Unknown')}</div></div>
          <div class="detail-item"><div class="detail-label">Status</div><div class="detail-value">${UI.statusBadge(a.status)}</div></div>
          <div class="detail-item"><div class="detail-label">Doctor</div><div class="detail-value">${UI.escapeHtml(d ? d.name : 'Unassigned')}</div></div>
          <div class="detail-item"><div class="detail-label">Specialization</div><div class="detail-value">${UI.escapeHtml(d ? d.specialization : '—')}</div></div>
          <div class="detail-item"><div class="detail-label">Department</div><div class="detail-value">${UI.escapeHtml(a.department)}</div></div>
          <div class="detail-item"><div class="detail-label">Visit Type</div><div class="detail-value">${UI.escapeHtml(a.type || 'Consultation')}</div></div>
          <div class="detail-item full"><div class="detail-label">Reason / Clinical Notes</div><div class="detail-value" style="font-weight:500;">${UI.escapeHtml(a.reason || 'No reason provided.')}</div></div>
        </div>
      `,
      footer: `
        ${a.status !== 'Cancelled' && a.status !== 'Completed' ? `<button type="button" class="btn btn-danger-soft" id="adCancelAptBtn">Cancel Visit</button>` : ''}
        <button type="button" class="btn btn-secondary" id="adCloseBtn">Close</button>
        <button type="button" class="btn btn-primary" id="adEditBtn">${Icons.get('edit')} Edit</button>
      `,
      onMount(dialog) {
        dialog.querySelector('#adCloseBtn').addEventListener('click', UI.closeModal);
        dialog.querySelector('#adEditBtn').addEventListener('click', () => openFormModal(a.id));
        dialog.querySelector('#adCancelAptBtn')?.addEventListener('click', () => {
          Store.updateAppointment(a.id, { status: 'Cancelled' });
          UI.toast(`Appointment ${a.id} cancelled`, 'warning');
          UI.closeModal();
          App.refreshCurrentView();
        });
      }
    });
  }

  return { render, openFormModal, openDetailsModal };
})();

/* ==========================================================================
   MedCare HMS — Department Management View
   (Cardiology, Pediatrics, Neurology, Emergency, General Medicine)
   ========================================================================== */

window.DepartmentsView = (function () {
  function render(container) {
    const departments = Store.getDepartments();
    const doctors = Store.getDoctors();
    const patients = Store.getPatients();
    const appointments = Store.getAppointments();

    const totalBeds = departments.reduce((s, d) => s + d.totalBeds, 0);
    const occupiedBeds = departments.reduce((s, d) => s + d.occupiedBeds, 0);
    const availableBeds = Math.max(0, totalBeds - occupiedBeds);
    const occRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

    container.innerHTML = `
      <div class="stack-lg view-enter">
        <!-- Summary Strip -->
        <section class="mini-stat-strip">
          <div class="mini-stat">
            <div class="mini-stat-icon stat-icon blue">${Icons.get('building')}</div>
            <div><div class="mini-stat-value">${departments.length}</div><div class="mini-stat-label">Departments</div></div>
          </div>
          <div class="mini-stat">
            <div class="mini-stat-icon stat-icon indigo">${Icons.get('bed')}</div>
            <div><div class="mini-stat-value">${totalBeds}</div><div class="mini-stat-label">Total Beds</div></div>
          </div>
          <div class="mini-stat">
            <div class="mini-stat-icon stat-icon emerald">${Icons.get('checkCircle')}</div>
            <div><div class="mini-stat-value">${availableBeds}</div><div class="mini-stat-label">Available Beds</div></div>
          </div>
          <div class="mini-stat">
            <div class="mini-stat-icon stat-icon amber">${Icons.get('activity')}</div>
            <div><div class="mini-stat-value">${occRate}%</div><div class="mini-stat-label">Avg Occupancy</div></div>
          </div>
        </section>

        <!-- Department Cards Grid -->
        <section class="grid-3">
          ${departments.map(dept => {
            const deptDocs = doctors.filter(d => d.department === dept.name);
            const deptPatients = patients.filter(p => p.department === dept.name);
            const deptApts = appointments.filter(a => a.department === dept.name && a.status !== 'Cancelled');
            const head = Store.getDoctorById(dept.headDoctorId);
            const avail = Math.max(0, dept.totalBeds - dept.occupiedBeds);
            const pct = dept.totalBeds > 0 ? Math.round((dept.occupiedBeds / dept.totalBeds) * 100) : 0;
            const fillClass = pct >= 85 ? 'danger' : pct >= 65 ? 'warn' : '';

            return `
              <article class="dept-card">
                <div class="dept-banner" style="background:${dept.gradient};">
                  <div>
                    <h3 class="dept-name">${UI.escapeHtml(dept.name)}</h3>
                    <div class="dept-floor">${UI.escapeHtml(dept.floor)}</div>
                  </div>
                  <div class="dept-banner-icon">${Icons.get(dept.icon || 'building')}</div>
                </div>

                <div class="dept-body">
                  <p class="dept-desc">${UI.escapeHtml(dept.description)}</p>

                  <div class="dept-metrics">
                    <div class="dept-metric">
                      <div class="dept-metric-val">${deptDocs.length}</div>
                      <div class="dept-metric-lbl">Doctors</div>
                    </div>
                    <div class="dept-metric">
                      <div class="dept-metric-val">${deptPatients.length}</div>
                      <div class="dept-metric-lbl">Patients</div>
                    </div>
                    <div class="dept-metric">
                      <div class="dept-metric-val">${deptApts.length}</div>
                      <div class="dept-metric-lbl">Visits</div>
                    </div>
                  </div>

                  <div class="progress-block">
                    <div class="progress-label-row">
                      <span>Bed Capacity (${dept.occupiedBeds}/${dept.totalBeds})</span>
                      <span class="text-primary">${avail} free &bull; ${pct}%</span>
                    </div>
                    <div class="progress-track">
                      <div class="progress-fill ${fillClass}" style="width:${pct}%;"></div>
                    </div>
                  </div>

                  <div class="dept-head">
                    <div>
                      <div class="cell-sub">Head of Department</div>
                      <div class="cell-title">${UI.escapeHtml(head ? head.name : 'Not Assigned')}</div>
                    </div>
                    <div class="cell-sub mono">${UI.escapeHtml(dept.code)}</div>
                  </div>

                  <div class="flex-center" style="margin-top:4px;">
                    <button type="button" class="btn btn-soft btn-sm" style="flex:1;" data-action="view" data-id="${UI.escapeHtml(dept.id)}">${Icons.get('eye')} Details</button>
                    <button type="button" class="btn btn-secondary btn-sm" data-action="edit" data-id="${UI.escapeHtml(dept.id)}">${Icons.get('edit')} Manage Beds</button>
                  </div>
                </div>
              </article>
            `;
          }).join('')}
        </section>

        <!-- Department Bed Comparison Table -->
        <section class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Bed Allocation Summary</h3>
              <p class="card-subtitle">Quick overview of bed availability and direct contact lines</p>
            </div>
          </div>
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Department</th>
                  <th>Location</th>
                  <th>Direct Phone</th>
                  <th>Total Beds</th>
                  <th>Occupied</th>
                  <th>Available</th>
                  <th>Utilization</th>
                  <th class="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                ${departments.map(dept => {
                  const avail = Math.max(0, dept.totalBeds - dept.occupiedBeds);
                  const pct = dept.totalBeds > 0 ? Math.round((dept.occupiedBeds / dept.totalBeds) * 100) : 0;
                  return `
                    <tr>
                      <td class="fw-bold">${UI.escapeHtml(dept.name)}</td>
                      <td>${UI.escapeHtml(dept.floor)}</td>
                      <td class="mono" style="font-size:12.5px;">${UI.escapeHtml(dept.phone)}</td>
                      <td>${dept.totalBeds}</td>
                      <td>${dept.occupiedBeds}</td>
                      <td><span class="badge ${avail > 5 ? 'badge-success' : 'badge-warning'} no-dot">${avail} free</span></td>
                      <td style="min-width:140px;">
                        <div class="flex-center">
                          <div class="progress-track" style="flex:1;">
                            <div class="progress-fill ${pct >= 85 ? 'danger' : pct >= 65 ? 'warn' : ''}" style="width:${pct}%;"></div>
                          </div>
                          <span style="font-size:12px;font-weight:700;min-width:34px;text-align:right;">${pct}%</span>
                        </div>
                      </td>
                      <td class="text-right">
                        <button type="button" class="btn btn-secondary btn-xs" data-action="edit" data-id="${UI.escapeHtml(dept.id)}">Adjust</button>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    `;

    container.querySelectorAll('[data-action]').forEach(btn => {
      const id = btn.getAttribute('data-id');
      const act = btn.getAttribute('data-action');
      btn.addEventListener('click', () => {
        if (act === 'view') openDetailsModal(id);
        else if (act === 'edit') openEditModal(id);
      });
    });
  }

  function openDetailsModal(deptId) {
    const dept = Store.getDepartmentById(deptId);
    if (!dept) return;
    const docs = Store.getDoctors().filter(d => d.department === dept.name);
    const pts = Store.getPatients().filter(p => p.department === dept.name);
    const head = Store.getDoctorById(dept.headDoctorId);
    const avail = Math.max(0, dept.totalBeds - dept.occupiedBeds);

    UI.openModal({
      title: `${dept.name} Department`,
      subtitle: `${dept.floor} • Extension ${dept.code}`,
      size: 'lg',
      body: `
        <div class="dept-banner" style="background:${dept.gradient};border-radius:14px;margin-bottom:18px;">
          <div>
            <h3 style="margin:0;font-size:21px;font-weight:800;">${UI.escapeHtml(dept.name)}</h3>
            <p style="margin:4px 0 0;font-size:13px;opacity:0.92;">${UI.escapeHtml(dept.description)}</p>
          </div>
          <div class="dept-banner-icon">${Icons.get(dept.icon || 'building')}</div>
        </div>

        <div class="detail-grid">
          <div class="detail-item"><div class="detail-label">Head of Department</div><div class="detail-value">${UI.escapeHtml(head ? head.name : 'Not Assigned')}</div></div>
          <div class="detail-item"><div class="detail-label">Direct Phone</div><div class="detail-value">${UI.escapeHtml(dept.phone)}</div></div>
          <div class="detail-item"><div class="detail-label">Total / Occupied Beds</div><div class="detail-value">${dept.totalBeds} total &bull; ${dept.occupiedBeds} occupied</div></div>
          <div class="detail-item"><div class="detail-label">Available Beds</div><div class="detail-value text-success">${avail} beds available</div></div>
        </div>

        <div class="section-heading"><span>Assigned Doctors (${docs.length})</span></div>
        ${docs.length ? `
          <div class="grid-2" style="margin-bottom:14px;">
            ${docs.map(d => `
              <div style="display:flex;align-items:center;gap:10px;padding:10px;border:1px solid var(--border);border-radius:10px;background:var(--bg-subtle);">
                ${UI.renderAvatar(d.name, d.id)}
                <div style="min-width:0;flex:1;">
                  <div class="cell-title">${UI.escapeHtml(d.name)}</div>
                  <div class="cell-sub">${UI.escapeHtml(d.specialization)}</div>
                </div>
                ${UI.statusBadge(d.status)}
              </div>
            `).join('')}
          </div>
        ` : '<div class="cell-sub">No doctors assigned to this department.</div>'}

        <div class="section-heading"><span>Patients in Department (${pts.length})</span></div>
        ${pts.length ? `
          <div class="table-responsive" style="border:1px solid var(--border);border-radius:10px;">
            <table class="data-table compact">
              <thead><tr><th>ID</th><th>Patient</th><th>Room</th><th>Status</th></tr></thead>
              <tbody>
                ${pts.map(p => `
                  <tr>
                    <td><span class="id-tag">${UI.escapeHtml(p.id)}</span></td>
                    <td class="fw-bold">${UI.escapeHtml(p.name)}</td>
                    <td>${UI.escapeHtml(p.room || '—')}</td>
                    <td>${UI.statusBadge(p.status)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : '<div class="cell-sub">No patients currently assigned to this department.</div>'}
      `,
      footer: `
        <button type="button" class="btn btn-secondary" id="ddCloseBtn">Close</button>
        <button type="button" class="btn btn-primary" id="ddEditBtn">${Icons.get('edit')} Manage Beds &amp; Info</button>
      `,
      onMount(dialog) {
        dialog.querySelector('#ddCloseBtn').addEventListener('click', UI.closeModal);
        dialog.querySelector('#ddEditBtn').addEventListener('click', () => openEditModal(dept.id));
      }
    });
  }

  function openEditModal(deptId) {
    const dept = Store.getDepartmentById(deptId);
    if (!dept) return;

    UI.openModal({
      title: `Manage ${dept.name}`,
      subtitle: 'Update bed capacity, occupied count, and department details',
      body: `
        <form id="deptForm" class="form-grid">
          <div class="form-group">
            <label class="form-label">Total Beds <span class="req">*</span></label>
            <input type="number" name="totalBeds" min="1" max="500" class="form-control" value="${dept.totalBeds}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Occupied Beds <span class="req">*</span></label>
            <input type="number" name="occupiedBeds" min="0" max="500" class="form-control" value="${dept.occupiedBeds}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Head of Department</label>
            <select name="headDoctorId" class="form-control">
              <option value="">Not Assigned</option>
              ${UI.doctorOptions(dept.headDoctorId, dept.name)}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Direct Phone</label>
            <input type="text" name="phone" class="form-control" value="${UI.escapeHtml(dept.phone)}" />
          </div>
          <div class="form-group full">
            <label class="form-label">Floor / Wing Location</label>
            <input type="text" name="floor" class="form-control" value="${UI.escapeHtml(dept.floor)}" />
          </div>
          <div class="form-group full">
            <label class="form-label">Description</label>
            <textarea name="description" class="form-control">${UI.escapeHtml(dept.description)}</textarea>
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" id="deCancelBtn">Cancel</button>
        <button type="submit" form="deptForm" class="btn btn-primary">${Icons.get('check')} Save Changes</button>
      `,
      onMount(dialog) {
        dialog.querySelector('#deCancelBtn').addEventListener('click', UI.closeModal);
        dialog.querySelector('#deptForm').addEventListener('submit', e => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const totalBeds = Math.max(1, Number(fd.get('totalBeds')) || 1);
          const occupiedBeds = Math.max(0, Number(fd.get('occupiedBeds')) || 0);
          if (occupiedBeds > totalBeds) {
            UI.toast('Occupied beds cannot exceed total bed capacity.', 'error');
            return;
          }
          Store.updateDepartment(dept.id, {
            totalBeds,
            occupiedBeds,
            headDoctorId: fd.get('headDoctorId'),
            phone: fd.get('phone').trim(),
            floor: fd.get('floor').trim(),
            description: fd.get('description').trim()
          });
          UI.toast(`Updated ${dept.name} department`);
          UI.closeModal();
          App.refreshCurrentView();
        });
      }
    });
  }

  return { render, openDetailsModal, openEditModal };
})();

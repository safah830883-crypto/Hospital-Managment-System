/* ==========================================================================
   MedCare HMS — Dashboard View
   ========================================================================== */

window.DashboardView = (function () {
  function render(container) {
    const stats = Store.getSummaryStats();
    const today = Store.isoOffset(0);
    const appointments = Store.getAppointments();
    const todayList = appointments
      .filter(a => a.date === today)
      .sort((a, b) => (a.time || '').localeCompare(b.time || ''));
    const displayList = todayList.length ? todayList : appointments.slice(0, 5);
    const recentPatients = Store.getPatients().slice(0, 5);
    const activities = Store.getActivities().slice(0, 6);
    const departments = Store.getDepartments();

    const greetingHour = new Date().getHours();
    const greeting = greetingHour < 12 ? 'Good morning' : greetingHour < 18 ? 'Good afternoon' : 'Good evening';

    container.innerHTML = `
      <div class="stack-lg view-enter">
        <!-- Welcome Banner -->
        <section class="welcome-banner">
          <div>
            <h2 class="welcome-title">${greeting}, Dr. Sarah Admin</h2>
            <p class="welcome-sub">
              You have <strong>${stats.todayAppointments}</strong> active appointments today,
              <strong>${stats.availableBeds}</strong> available beds across ${departments.length} departments,
              and <strong>${stats.unpaidCount}</strong> pending invoice${stats.unpaidCount === 1 ? '' : 's'}.
            </p>
          </div>
          <div class="welcome-actions">
            <button type="button" class="btn btn-white" id="dashAddPatientBtn">${Icons.get('userPlus')} New Patient</button>
            <button type="button" class="btn btn-glass" id="dashBookAptBtn">${Icons.get('calendarPlus')} Book Appointment</button>
          </div>
        </section>

        <!-- Primary KPI Cards -->
        <section class="grid-4">
          <div class="stat-card" data-nav="patients">
            <div class="stat-top">
              <div>
                <div class="stat-label">Total Patients</div>
                <div class="stat-value">${stats.totalPatients}</div>
              </div>
              <div class="stat-icon blue">${Icons.get('users')}</div>
            </div>
            <div class="stat-footer">
              <span>${stats.admittedPatients} currently admitted</span>
              <span class="trend-pill up">${Icons.get('trendingUp')} Active</span>
            </div>
          </div>

          <div class="stat-card" data-nav="doctors">
            <div class="stat-top">
              <div>
                <div class="stat-label">Total Doctors</div>
                <div class="stat-value">${stats.totalDoctors}</div>
              </div>
              <div class="stat-icon teal">${Icons.get('stethoscope')}</div>
            </div>
            <div class="stat-footer">
              <span>${stats.activeDoctors} on active duty</span>
              <span class="trend-pill neutral">5 Depts</span>
            </div>
          </div>

          <div class="stat-card" data-nav="appointments">
            <div class="stat-top">
              <div>
                <div class="stat-label">Total Appointments</div>
                <div class="stat-value">${stats.totalAppointments}</div>
              </div>
              <div class="stat-icon indigo">${Icons.get('calendar')}</div>
            </div>
            <div class="stat-footer">
              <span>${stats.todayAppointments} scheduled today</span>
              <span class="trend-pill up">Synced</span>
            </div>
          </div>

          <div class="stat-card" data-nav="departments">
            <div class="stat-top">
              <div>
                <div class="stat-label">Available Beds</div>
                <div class="stat-value">${stats.availableBeds}</div>
              </div>
              <div class="stat-icon emerald">${Icons.get('bed')}</div>
            </div>
            <div class="stat-footer">
              <span>${stats.occupiedBeds} / ${stats.totalBeds} occupied</span>
              <span class="trend-pill ${stats.occupancyRate > 80 ? 'warn' : 'up'}">${stats.occupancyRate}% full</span>
            </div>
          </div>
        </section>

        <!-- Charts Row -->
        <section class="dashboard-main-grid">
          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">Department Appointments &amp; Patients</h3>
                <p class="card-subtitle">Current workload comparison across all hospital departments</p>
              </div>
              <button type="button" class="link-btn" data-nav="reports">Full Reports &rarr;</button>
            </div>
            <div class="card-body">
              <div class="chart-container" id="dashWorkloadChart"></div>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">Bed Occupancy Overview</h3>
                <p class="card-subtitle">Occupied vs. available beds hospital-wide</p>
              </div>
              <button type="button" class="link-btn" data-nav="departments">Manage &rarr;</button>
            </div>
            <div class="card-body">
              <div id="dashBedDonut"></div>
              <div style="margin-top:18px;padding-top:16px;border-top:1px solid var(--border);" class="flex-between">
                <div>
                  <div class="cell-sub">Revenue Collected</div>
                  <div style="font-size:17px;font-weight:800;color:var(--success);">${UI.formatCurrency(stats.totalCollected)}</div>
                </div>
                <div style="text-align:right;">
                  <div class="cell-sub">Pending Balance</div>
                  <div style="font-size:17px;font-weight:800;color:var(--warning);">${UI.formatCurrency(stats.totalPending)}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Tables & Activity Row -->
        <section class="dashboard-bottom-grid">
          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">${todayList.length ? "Today's Appointments" : 'Recent Appointments'}</h3>
                <p class="card-subtitle">${todayList.length ? UI.formatDate(today) : 'Latest scheduled visits'}</p>
              </div>
              <button type="button" class="btn btn-soft btn-xs" data-nav="appointments">View All</button>
            </div>
            <div class="table-responsive">
              <table class="data-table compact">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Time</th>
                    <th>Status</th>
                    <th class="text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  ${displayList.length ? displayList.map(apt => {
                    const p = Store.getPatientById(apt.patientId);
                    const d = Store.getDoctorById(apt.doctorId);
                    return `
                      <tr>
                        <td>
                          <div class="cell-title">${UI.escapeHtml(p ? p.name : 'Unknown')}</div>
                          <div class="cell-sub">${UI.escapeHtml(apt.department)}</div>
                        </td>
                        <td>
                          <div class="cell-title">${UI.escapeHtml(d ? d.name : 'Unassigned')}</div>
                          <div class="cell-sub">${UI.escapeHtml(apt.type || 'Visit')}</div>
                        </td>
                        <td>
                          <div class="cell-title">${UI.formatTime(apt.time)}</div>
                          <div class="cell-sub">${UI.formatDate(apt.date)}</div>
                        </td>
                        <td>${UI.statusBadge(apt.status)}</td>
                        <td class="text-right">
                          <div class="row-actions">
                            ${apt.status !== 'Completed' && apt.status !== 'Cancelled' ? `
                              <button type="button" class="action-icon-btn success" data-complete-apt="${UI.escapeHtml(apt.id)}" title="Mark Completed">${Icons.get('check')}</button>
                            ` : ''}
                            <button type="button" class="action-icon-btn" data-edit-apt="${UI.escapeHtml(apt.id)}" title="Edit Appointment">${Icons.get('edit')}</button>
                          </div>
                        </td>
                      </tr>
                    `;
                  }).join('') : `<tr><td colspan="5" style="text-align:center;padding:28px;color:var(--text-muted);">No appointments scheduled.</td></tr>`}
                </tbody>
              </table>
            </div>
          </div>

          <div class="stack-md">
            <div class="card">
              <div class="card-header">
                <h3 class="card-title">Quick Actions</h3>
              </div>
              <div class="card-body">
                <div class="quick-actions-grid">
                  <button type="button" class="quick-action-tile" data-quick="patient">
                    <span class="stat-icon blue" style="width:34px;height:34px;border-radius:9px;">${Icons.get('userPlus')}</span>
                    <span>Add Patient</span>
                  </button>
                  <button type="button" class="quick-action-tile" data-quick="doctor">
                    <span class="stat-icon teal" style="width:34px;height:34px;border-radius:9px;">${Icons.get('stethoscope')}</span>
                    <span>Add Doctor</span>
                  </button>
                  <button type="button" class="quick-action-tile" data-quick="appointment">
                    <span class="stat-icon indigo" style="width:34px;height:34px;border-radius:9px;">${Icons.get('calendarPlus')}</span>
                    <span>Book Visit</span>
                  </button>
                  <button type="button" class="quick-action-tile" data-quick="bill">
                    <span class="stat-icon amber" style="width:34px;height:34px;border-radius:9px;">${Icons.get('receipt')}</span>
                    <span>Create Bill</span>
                  </button>
                </div>
              </div>
            </div>

            <div class="card">
              <div class="card-header">
                <h3 class="card-title">Recent Activity</h3>
              </div>
              <div class="card-body">
                <div class="activity-list">
                  ${activities.map(act => {
                    const iconMap = {
                      patient: { icon: 'users', cls: 'blue' },
                      doctor: { icon: 'stethoscope', cls: 'teal' },
                      appointment: { icon: 'calendar', cls: 'indigo' },
                      billing: { icon: 'creditCard', cls: 'emerald' },
                      department: { icon: 'building', cls: 'amber' }
                    };
                    const meta = iconMap[act.type] || { icon: 'info', cls: 'blue' };
                    return `
                      <div class="activity-item">
                        <div class="activity-icon stat-icon ${meta.cls}" style="width:34px;height:34px;">${Icons.get(meta.icon)}</div>
                        <div style="min-width:0;">
                          <div class="activity-text">${act.message}</div>
                          <div class="activity-time">${UI.timeAgo(act.time)}</div>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Recent Patients Strip -->
        <section class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Recent Patients</h3>
              <p class="card-subtitle">Latest registered and admitted patients</p>
            </div>
            <button type="button" class="btn btn-soft btn-xs" data-nav="patients">Manage Patients</button>
          </div>
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Patient ID</th>
                  <th>Name</th>
                  <th>Age / Gender</th>
                  <th>Department</th>
                  <th>Assigned Doctor</th>
                  <th>Status</th>
                  <th class="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                ${recentPatients.map(p => {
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
                      <td>${UI.escapeHtml(p.age)} yrs / ${UI.escapeHtml(p.gender)}</td>
                      <td>${UI.escapeHtml(p.department)}</td>
                      <td>${UI.escapeHtml(doc ? doc.name : 'Unassigned')}</td>
                      <td>${UI.statusBadge(p.status)}</td>
                      <td class="text-right">
                        <button type="button" class="btn btn-secondary btn-xs" data-view-patient="${UI.escapeHtml(p.id)}">View</button>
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

    // Render charts
    const deptLabels = departments.map(d => d.name.replace('General Medicine', 'General'));
    const deptPatients = departments.map(d => Store.getPatients().filter(p => p.department === d.name).length);
    const deptApts = departments.map(d => appointments.filter(a => a.department === d.name).length);

    Charts.renderBarChart(container.querySelector('#dashWorkloadChart'), {
      labels: deptLabels,
      series: [
        { name: 'Patients', values: deptPatients, color: '#0284C7' },
        { name: 'Appointments', values: deptApts, color: '#38BDF8' }
      ],
      height: 235
    });

    Charts.renderDonutChart(container.querySelector('#dashBedDonut'), {
      items: [
        { label: 'Occupied Beds', value: stats.occupiedBeds, color: '#0284C7' },
        { label: 'Available Beds', value: stats.availableBeds, color: '#10B981' }
      ],
      centerValue: stats.occupancyRate + '%',
      centerLabel: 'Occupied',
      size: 162
    });

    // Event bindings
    container.querySelectorAll('[data-nav]').forEach(el => {
      el.addEventListener('click', () => App.navigate(el.getAttribute('data-nav')));
    });
    container.querySelector('#dashAddPatientBtn')?.addEventListener('click', () => PatientsView.openFormModal());
    container.querySelector('#dashBookAptBtn')?.addEventListener('click', () => AppointmentsView.openFormModal());
    container.querySelectorAll('[data-quick]').forEach(el => {
      el.addEventListener('click', () => App.handleQuickAction(el.getAttribute('data-quick')));
    });
    container.querySelectorAll('[data-view-patient]').forEach(el => {
      el.addEventListener('click', () => PatientsView.openDetailsModal(el.getAttribute('data-view-patient')));
    });
    container.querySelectorAll('[data-complete-apt]').forEach(el => {
      el.addEventListener('click', () => {
        Store.updateAppointment(el.getAttribute('data-complete-apt'), { status: 'Completed' });
        UI.toast('Appointment marked as completed');
        App.refreshCurrentView();
      });
    });
    container.querySelectorAll('[data-edit-apt]').forEach(el => {
      el.addEventListener('click', () => AppointmentsView.openFormModal(el.getAttribute('data-edit-apt')));
    });
  }

  return { render };
})();

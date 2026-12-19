/* ==========================================================================
   MedCare HMS — Reports & Analytics View
   ========================================================================== */

window.ReportsView = (function () {
  const state = {
    tab: 'overview',
    department: 'All'
  };

  function render(container) {
    const allPatients = Store.getPatients();
    const allAppointments = Store.getAppointments();
    const allBills = Store.getBills();
    const departments = Store.getDepartments();
    const doctors = Store.getDoctors();

    const patients = state.department === 'All' ? allPatients : allPatients.filter(p => p.department === state.department);
    const appointments = state.department === 'All' ? allAppointments : allAppointments.filter(a => a.department === state.department);
    const bills = state.department === 'All' ? allBills : allBills.filter(b => b.department === state.department);

    const stats = Store.getSummaryStats();
    const completedApts = appointments.filter(a => a.status === 'Completed').length;
    const completionRate = appointments.length > 0 ? Math.round((completedApts / appointments.length) * 100) : 0;

    let billedSum = 0;
    let paidSum = 0;
    bills.forEach(b => {
      const t = Store.calcBillTotals(b);
      billedSum += t.total;
      paidSum += t.paid;
    });
    const avgBill = bills.length > 0 ? billedSum / bills.length : 0;
    const collectionRate = billedSum > 0 ? Math.round((paidSum / billedSum) * 100) : 0;

    container.innerHTML = `
      <div class="stack-lg view-enter">
        <!-- Reports Header Controls -->
        <section class="card no-print">
          <div class="card-header" style="border-bottom:0;">
            <div class="tab-pills" role="tablist">
              <button type="button" class="tab-pill ${state.tab === 'overview' ? 'active' : ''}" data-tab="overview">Hospital Statistics</button>
              <button type="button" class="tab-pill ${state.tab === 'patients' ? 'active' : ''}" data-tab="patients">Patient Reports</button>
              <button type="button" class="tab-pill ${state.tab === 'appointments' ? 'active' : ''}" data-tab="appointments">Appointment Reports</button>
            </div>
            <div class="toolbar-right">
              <select class="filter-select" id="repDeptFilter" aria-label="Filter reports by department">
                <option value="All">All Departments</option>
                ${UI.deptOptions(state.department)}
              </select>
              <button type="button" class="btn btn-secondary btn-sm" id="repExportBtn">${Icons.get('download')} Export CSV</button>
              <button type="button" class="btn btn-primary btn-sm" id="repPrintBtn">${Icons.get('printer')} Print Report</button>
            </div>
          </div>
        </section>

        <!-- Key Statistical KPIs -->
        <section class="grid-4">
          <div class="stat-card no-click">
            <div class="stat-top">
              <div><div class="stat-label">Bed Occupancy Rate</div><div class="stat-value">${stats.occupancyRate}%</div></div>
              <div class="stat-icon blue">${Icons.get('bed')}</div>
            </div>
            <div class="stat-footer"><span>${stats.occupiedBeds} of ${stats.totalBeds} beds filled</span></div>
          </div>
          <div class="stat-card no-click">
            <div class="stat-top">
              <div><div class="stat-label">Appointment Completion</div><div class="stat-value">${completionRate}%</div></div>
              <div class="stat-icon teal">${Icons.get('checkCircle')}</div>
            </div>
            <div class="stat-footer"><span>${completedApts} of ${appointments.length} visits completed</span></div>
          </div>
          <div class="stat-card no-click">
            <div class="stat-top">
              <div><div class="stat-label">Avg Invoice Value</div><div class="stat-value" style="font-size:26px;">${UI.formatCurrency(avgBill)}</div></div>
              <div class="stat-icon indigo">${Icons.get('receipt')}</div>
            </div>
            <div class="stat-footer"><span>Across ${bills.length} invoice${bills.length === 1 ? '' : 's'}</span></div>
          </div>
          <div class="stat-card no-click">
            <div class="stat-top">
              <div><div class="stat-label">Payment Collection Rate</div><div class="stat-value" style="color:var(--success);">${collectionRate}%</div></div>
              <div class="stat-icon emerald">${Icons.get('dollar')}</div>
            </div>
            <div class="stat-footer"><span>${UI.formatCurrency(paidSum)} collected</span></div>
          </div>
        </section>

        <div id="reportsTabContent"></div>
      </div>
    `;

    const tabContent = container.querySelector('#reportsTabContent');
    if (state.tab === 'overview') renderOverviewTab(tabContent, { departments, doctors, patients, appointments, bills });
    else if (state.tab === 'patients') renderPatientsTab(tabContent, patients);
    else renderAppointmentsTab(tabContent, appointments);

    // Events
    container.querySelectorAll('[data-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.tab = btn.getAttribute('data-tab');
        render(container);
      });
    });
    container.querySelector('#repDeptFilter')?.addEventListener('change', e => {
      state.department = e.target.value;
      render(container);
    });
    container.querySelector('#repPrintBtn')?.addEventListener('click', () => window.print());
    container.querySelector('#repExportBtn')?.addEventListener('click', () => {
      if (state.tab === 'patients') {
        UI.exportCSV(
          'hospital_patient_report.csv',
          ['ID', 'Name', 'Age', 'Gender', 'Blood Group', 'Department', 'Status', 'Registered Date'],
          patients.map(p => [p.id, p.name, p.age, p.gender, p.bloodGroup, p.department, p.status, p.admittedDate])
        );
      } else if (state.tab === 'appointments') {
        UI.exportCSV(
          'hospital_appointment_report.csv',
          ['ID', 'Patient', 'Doctor', 'Department', 'Date', 'Time', 'Type', 'Status'],
          appointments.map(a => [a.id, Store.getPatientById(a.patientId)?.name || '', Store.getDoctorById(a.doctorId)?.name || '', a.department, a.date, a.time, a.type, a.status])
        );
      } else {
        UI.exportCSV(
          'hospital_department_summary.csv',
          ['Department', 'Doctors', 'Patients', 'Appointments', 'Total Beds', 'Occupied Beds', 'Revenue Collected'],
          departments.map(d => {
            const rev = allBills.filter(b => b.department === d.name).reduce((s, b) => s + Store.calcBillTotals(b).paid, 0);
            return [
              d.name,
              doctors.filter(x => x.department === d.name).length,
              allPatients.filter(x => x.department === d.name).length,
              allAppointments.filter(x => x.department === d.name).length,
              d.totalBeds,
              d.occupiedBeds,
              rev.toFixed(2)
            ];
          })
        );
      }
    });
  }

  function renderOverviewTab(target, { departments, doctors, patients, appointments, bills }) {
    target.innerHTML = `
      <div class="stack-lg">
        <div class="grid-2">
          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">Patients &amp; Visits by Department</h3>
                <p class="card-subtitle">Operational volume comparison across departments</p>
              </div>
            </div>
            <div class="card-body"><div id="repDeptBarChart"></div></div>
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">Billing Status Breakdown</h3>
                <p class="card-subtitle">Distribution of invoice payment states</p>
              </div>
            </div>
            <div class="card-body"><div id="repBillingDonut"></div></div>
          </div>
        </div>

        <div class="grid-2">
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Revenue Collected by Department</h3>
            </div>
            <div class="card-body"><div id="repRevenueBars"></div></div>
          </div>

          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Department Occupancy Rates</h3>
            </div>
            <div class="card-body"><div id="repOccBars"></div></div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Hospital Department Performance Table</h3>
              <p class="card-subtitle">Consolidated staffing, patient load, beds, and revenue summary</p>
            </div>
          </div>
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Department</th>
                  <th>Doctors</th>
                  <th>Patients</th>
                  <th>Appointments</th>
                  <th>Bed Capacity</th>
                  <th>Collected Revenue</th>
                </tr>
              </thead>
              <tbody>
                ${departments.map(d => {
                  const docC = doctors.filter(x => x.department === d.name).length;
                  const patC = Store.getPatients().filter(x => x.department === d.name).length;
                  const aptC = Store.getAppointments().filter(x => x.department === d.name).length;
                  const rev = Store.getBills().filter(b => b.department === d.name).reduce((s, b) => s + Store.calcBillTotals(b).paid, 0);
                  return `
                    <tr>
                      <td class="fw-bold">${UI.escapeHtml(d.name)}</td>
                      <td>${docC}</td>
                      <td>${patC}</td>
                      <td>${aptC}</td>
                      <td>${d.occupiedBeds} / ${d.totalBeds} (${Math.round((d.occupiedBeds / d.totalBeds) * 100)}%)</td>
                      <td class="text-success fw-bold">${UI.formatCurrency(rev)}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    Charts.renderBarChart(target.querySelector('#repDeptBarChart'), {
      labels: departments.map(d => d.name.replace('General Medicine', 'General')),
      series: [
        { name: 'Patients', values: departments.map(d => Store.getPatients().filter(p => p.department === d.name).length), color: '#0284C7' },
        { name: 'Appointments', values: departments.map(d => Store.getAppointments().filter(a => a.department === d.name).length), color: '#0EA5E9' },
        { name: 'Doctors', values: departments.map(d => doctors.filter(doc => doc.department === d.name).length), color: '#14B8A6' }
      ],
      height: 245
    });

    const billStatusCounts = ['Paid', 'Pending', 'Partial', 'Overdue'].map(st => ({
      label: st,
      value: bills.filter(b => b.status === st).length,
      color: st === 'Paid' ? '#10B981' : st === 'Pending' ? '#F59E0B' : st === 'Partial' ? '#7C3AED' : '#EF4444'
    }));
    Charts.renderDonutChart(target.querySelector('#repBillingDonut'), {
      items: billStatusCounts,
      centerValue: bills.length,
      centerLabel: 'Invoices',
      size: 170
    });

    Charts.renderHorizontalBars(target.querySelector('#repRevenueBars'), departments.map(d => {
      const rev = Store.getBills().filter(b => b.department === d.name).reduce((s, b) => s + Store.calcBillTotals(b).paid, 0);
      return { label: d.name, value: rev, display: UI.formatCurrency(rev), color: 'linear-gradient(90deg, #10B981, #059669)' };
    }));

    Charts.renderHorizontalBars(target.querySelector('#repOccBars'), departments.map(d => {
      const pct = d.totalBeds > 0 ? Math.round((d.occupiedBeds / d.totalBeds) * 100) : 0;
      return {
        label: d.name,
        value: pct,
        max: 100,
        display: `${pct}% (${d.occupiedBeds}/${d.totalBeds})`,
        color: pct >= 85 ? 'linear-gradient(90deg, #EF4444, #DC2626)' : pct >= 65 ? 'linear-gradient(90deg, #F59E0B, #D97706)' : 'linear-gradient(90deg, #0EA5E9, #0284C7)'
      };
    }));
  }

  function renderPatientsTab(target, patients) {
    const byStatus = ['Admitted', 'Outpatient', 'Emergency', 'Discharged'].map(st => ({
      label: st,
      value: patients.filter(p => p.status === st).length,
      color: st === 'Admitted' ? '#0284C7' : st === 'Outpatient' ? '#0D9488' : st === 'Emergency' ? '#DC2626' : '#94A3B8'
    }));
    const byGender = ['Female', 'Male', 'Other'].map(g => ({
      label: g,
      value: patients.filter(p => p.gender === g).length,
      color: g === 'Female' ? '#0EA5E9' : g === 'Male' ? '#2563EB' : '#64748B'
    })).filter(x => x.value > 0);

    const ageGroups = [
      { label: 'Children (0–17)', value: patients.filter(p => p.age <= 17).length },
      { label: 'Young Adults (18–35)', value: patients.filter(p => p.age >= 18 && p.age <= 35).length },
      { label: 'Adults (36–55)', value: patients.filter(p => p.age >= 36 && p.age <= 55).length },
      { label: 'Seniors (56+)', value: patients.filter(p => p.age >= 56).length }
    ];

    target.innerHTML = `
      <div class="stack-lg">
        <div class="grid-3">
          <div class="card">
            <div class="card-header"><h3 class="card-title">Patient Status Distribution</h3></div>
            <div class="card-body"><div id="patStatusDonut"></div></div>
          </div>
          <div class="card">
            <div class="card-header"><h3 class="card-title">Gender Breakdown</h3></div>
            <div class="card-body"><div id="patGenderDonut"></div></div>
          </div>
          <div class="card">
            <div class="card-header"><h3 class="card-title">Age Group Distribution</h3></div>
            <div class="card-body"><div id="patAgeBars"></div></div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Patient Report Table</h3>
              <p class="card-subtitle">${patients.length} patient record${patients.length === 1 ? '' : 's'} included</p>
            </div>
          </div>
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr><th>ID</th><th>Patient</th><th>Age / Gender</th><th>Blood</th><th>Department</th><th>Registered</th><th>Status</th></tr>
              </thead>
              <tbody>
                ${patients.map(p => `
                  <tr>
                    <td><span class="id-tag">${UI.escapeHtml(p.id)}</span></td>
                    <td class="fw-bold">${UI.escapeHtml(p.name)}</td>
                    <td>${p.age} yrs &bull; ${UI.escapeHtml(p.gender)}</td>
                    <td>${UI.escapeHtml(p.bloodGroup)}</td>
                    <td>${UI.escapeHtml(p.department)}</td>
                    <td>${UI.formatDate(p.admittedDate)}</td>
                    <td>${UI.statusBadge(p.status)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    Charts.renderDonutChart(target.querySelector('#patStatusDonut'), { items: byStatus, centerValue: patients.length, centerLabel: 'Patients', size: 150 });
    Charts.renderDonutChart(target.querySelector('#patGenderDonut'), { items: byGender, centerValue: patients.length, centerLabel: 'Total', size: 150 });
    Charts.renderHorizontalBars(target.querySelector('#patAgeBars'), ageGroups.map(g => ({
      label: g.label,
      value: g.value,
      display: `${g.value} patients`
    })));
  }

  function renderAppointmentsTab(target, appointments) {
    const byStatus = ['Scheduled', 'Confirmed', 'Completed', 'Cancelled'].map(st => ({
      label: st,
      value: appointments.filter(a => a.status === st).length,
      color: st === 'Completed' ? '#10B981' : st === 'Confirmed' ? '#0D9488' : st === 'Scheduled' ? '#0284C7' : '#EF4444'
    }));

    const typesMap = {};
    appointments.forEach(a => {
      const k = a.type || 'Consultation';
      typesMap[k] = (typesMap[k] || 0) + 1;
    });
    const typeItems = Object.entries(typesMap).map(([label, value]) => ({ label, value, display: `${value} visits` }));

    target.innerHTML = `
      <div class="stack-lg">
        <div class="grid-2">
          <div class="card">
            <div class="card-header"><h3 class="card-title">Appointment Status Report</h3></div>
            <div class="card-body"><div id="aptStatusDonut"></div></div>
          </div>
          <div class="card">
            <div class="card-header"><h3 class="card-title">Visits by Appointment Type</h3></div>
            <div class="card-body"><div id="aptTypeBars"></div></div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Appointment Report Table</h3>
              <p class="card-subtitle">${appointments.length} appointment${appointments.length === 1 ? '' : 's'} included</p>
            </div>
          </div>
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr><th>ID</th><th>Patient</th><th>Doctor</th><th>Department</th><th>Date &amp; Time</th><th>Type</th><th>Status</th></tr>
              </thead>
              <tbody>
                ${appointments.map(a => `
                  <tr>
                    <td><span class="id-tag">${UI.escapeHtml(a.id)}</span></td>
                    <td class="fw-bold">${UI.escapeHtml(Store.getPatientById(a.patientId)?.name || 'Unknown')}</td>
                    <td>${UI.escapeHtml(Store.getDoctorById(a.doctorId)?.name || 'Unassigned')}</td>
                    <td>${UI.escapeHtml(a.department)}</td>
                    <td>${UI.formatDate(a.date)} <span class="cell-sub">${UI.formatTime(a.time)}</span></td>
                    <td>${UI.escapeHtml(a.type || 'Consultation')}</td>
                    <td>${UI.statusBadge(a.status)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    Charts.renderDonutChart(target.querySelector('#aptStatusDonut'), { items: byStatus, centerValue: appointments.length, centerLabel: 'Visits', size: 165 });
    Charts.renderHorizontalBars(target.querySelector('#aptTypeBars'), typeItems);
  }

  return { render };
})();

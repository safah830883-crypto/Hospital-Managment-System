/* ==========================================================================
   MedCare HMS — Application Controller & SPA Router
   ========================================================================== */

window.App = (function () {
  const routes = {
    dashboard: {
      title: 'Dashboard',
      subtitle: 'Hospital overview, beds, and daily operations',
      view: () => DashboardView
    },
    patients: {
      title: 'Patient Management',
      subtitle: 'Register, search, edit, and review patient medical records',
      view: () => PatientsView
    },
    doctors: {
      title: 'Doctor Management',
      subtitle: 'Physicians, specializations, schedules, and availability',
      view: () => DoctorsView
    },
    appointments: {
      title: 'Appointment Management',
      subtitle: 'Schedule, edit, complete, and manage patient visits',
      view: () => AppointmentsView
    },
    departments: {
      title: 'Department Management',
      subtitle: 'Cardiology, Pediatrics, Neurology, Emergency & General Medicine',
      view: () => DepartmentsView
    },
    billing: {
      title: 'Billing Management',
      subtitle: 'Create invoices, track payment status, and collect revenue',
      view: () => BillingView
    },
    reports: {
      title: 'Reports & Analytics',
      subtitle: 'Hospital statistics, patient reports, and appointment insights',
      view: () => ReportsView
    }
  };

  let currentRoute = 'dashboard';

  function navigate(routeKey) {
    const key = routes[routeKey] ? routeKey : 'dashboard';
    currentRoute = key;
    if (window.location.hash !== '#' + key) {
      history.replaceState(null, '', '#' + key);
    }

    // Update active nav item
    document.querySelectorAll('.nav-item[data-route]').forEach(el => {
      el.classList.toggle('active', el.getAttribute('data-route') === key);
    });

    // Update page headings
    const meta = routes[key];
    const titleEl = document.getElementById('pageTitle');
    const subEl = document.getElementById('pageSubtitle');
    if (titleEl) titleEl.textContent = meta.title;
    if (subEl) subEl.textContent = meta.subtitle;

    // Close mobile sidebar if open
    closeMobileSidebar();
    closeAllDropdowns();
    Charts.hideTooltip();

    refreshCurrentView();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function refreshCurrentView() {
    const container = document.getElementById('mainContent');
    if (!container) return;
    const meta = routes[currentRoute] || routes.dashboard;
    meta.view().render(container);
    updateChromeStats();
  }

  function updateChromeStats() {
    const stats = Store.getSummaryStats();
    const setBadge = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    setBadge('badgePatients', stats.totalPatients);
    setBadge('badgeDoctors', stats.totalDoctors);
    setBadge('badgeAppointments', stats.todayAppointments);
    setBadge('badgeBilling', stats.unpaidCount);

    const bedSub = document.getElementById('sidebarBedSummary');
    const bedBar = document.getElementById('sidebarBedBar');
    if (bedSub) bedSub.textContent = `${stats.availableBeds} / ${stats.totalBeds} beds available`;
    if (bedBar) bedBar.style.width = stats.occupancyRate + '%';

    // Notifications dot & list
    const dot = document.getElementById('notifDot');
    const list = document.getElementById('notifList');
    const unread = !Store.areNotificationsRead();
    if (dot) dot.hidden = !unread;
    if (list) {
      const acts = Store.getActivities().slice(0, 6);
      list.innerHTML = acts.length ? acts.map(act => {
        const iconMap = {
          patient: { icon: 'users', cls: 'blue' },
          doctor: { icon: 'stethoscope', cls: 'teal' },
          appointment: { icon: 'calendar', cls: 'indigo' },
          billing: { icon: 'creditCard', cls: 'emerald' },
          department: { icon: 'building', cls: 'amber' }
        };
        const m = iconMap[act.type] || { icon: 'info', cls: 'blue' };
        return `
          <div class="notif-item">
            <div class="notif-item-icon stat-icon ${m.cls}" style="width:30px;height:30px;">${Icons.get(m.icon)}</div>
            <div style="min-width:0;">
              <div class="notif-item-title">${act.message}</div>
              <div class="notif-item-time">${UI.timeAgo(act.time)}</div>
            </div>
          </div>
        `;
      }).join('') : '<div class="gs-empty">No recent alerts.</div>';
    }
  }

  function handleQuickAction(action) {
    closeAllDropdowns();
    if (action === 'patient') PatientsView.openFormModal();
    else if (action === 'doctor') DoctorsView.openFormModal();
    else if (action === 'appointment') AppointmentsView.openFormModal();
    else if (action === 'bill') BillingView.openFormModal();
  }

  function closeMobileSidebar() {
    document.getElementById('appShell')?.classList.remove('mobile-open');
  }

  function closeAllDropdowns() {
    const qMenu = document.getElementById('quickAddMenu');
    const nMenu = document.getElementById('notifMenu');
    const gsRes = document.getElementById('globalSearchResults');
    if (qMenu) qMenu.hidden = true;
    if (nMenu) nMenu.hidden = true;
    if (gsRes) gsRes.hidden = true;
  }

  function setupGlobalSearch() {
    const input = document.getElementById('globalSearchInput');
    const results = document.getElementById('globalSearchResults');
    if (!input || !results) return;

    function runSearch() {
      const q = input.value.trim().toLowerCase();
      if (!q) {
        results.hidden = true;
        return;
      }

      const patients = Store.getPatients().filter(p =>
        [p.id, p.name, p.phone, p.department].some(v => String(v || '').toLowerCase().includes(q))
      ).slice(0, 4);
      const doctors = Store.getDoctors().filter(d =>
        [d.id, d.name, d.specialization, d.department].some(v => String(v || '').toLowerCase().includes(q))
      ).slice(0, 4);
      const bills = Store.getBills().filter(b =>
        [b.id, Store.getPatientById(b.patientId)?.name, b.status].some(v => String(v || '').toLowerCase().includes(q))
      ).slice(0, 3);

      let html = '';
      if (patients.length) {
        html += `<div class="gs-group-title">Patients</div>` + patients.map(p => `
          <button type="button" class="gs-item" data-gs-type="patient" data-gs-id="${UI.escapeHtml(p.id)}">
            ${UI.renderAvatar(p.name, p.id)}
            <div><div class="gs-item-title">${UI.escapeHtml(p.name)}</div><div class="gs-item-meta">${UI.escapeHtml(p.id)} &bull; ${UI.escapeHtml(p.department)}</div></div>
          </button>
        `).join('');
      }
      if (doctors.length) {
        html += `<div class="gs-group-title">Doctors</div>` + doctors.map(d => `
          <button type="button" class="gs-item" data-gs-type="doctor" data-gs-id="${UI.escapeHtml(d.id)}">
            ${UI.renderAvatar(d.name, d.id)}
            <div><div class="gs-item-title">${UI.escapeHtml(d.name)}</div><div class="gs-item-meta">${UI.escapeHtml(d.specialization)}</div></div>
          </button>
        `).join('');
      }
      if (bills.length) {
        html += `<div class="gs-group-title">Invoices</div>` + bills.map(b => `
          <button type="button" class="gs-item" data-gs-type="bill" data-gs-id="${UI.escapeHtml(b.id)}">
            <div class="stat-icon amber" style="width:34px;height:34px;border-radius:9px;">${Icons.get('receipt')}</div>
            <div><div class="gs-item-title">${UI.escapeHtml(b.id)} — ${UI.escapeHtml(Store.getPatientById(b.patientId)?.name || 'Patient')}</div><div class="gs-item-meta">${UI.escapeHtml(b.status)} &bull; ${UI.formatCurrency(Store.calcBillTotals(b).total)}</div></div>
          </button>
        `).join('');
      }

      results.innerHTML = html || `<div class="gs-empty">No matches for "${UI.escapeHtml(input.value)}"</div>`;
      results.hidden = false;

      results.querySelectorAll('[data-gs-type]').forEach(btn => {
        btn.addEventListener('click', () => {
          const type = btn.getAttribute('data-gs-type');
          const id = btn.getAttribute('data-gs-id');
          results.hidden = true;
          input.value = '';
          if (type === 'patient') PatientsView.openDetailsModal(id);
          else if (type === 'doctor') DoctorsView.openProfileModal(id);
          else if (type === 'bill') BillingView.openInvoiceModal(id);
        });
      });
    }

    input.addEventListener('input', runSearch);
    input.addEventListener('focus', () => { if (input.value.trim()) runSearch(); });
  }

  function init() {
    // Hydrate static icons
    Icons.hydrate(document);
    const brandLogo = document.getElementById('brandLogoIcon');
    if (brandLogo) brandLogo.innerHTML = Icons.get('hospitalCross');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    if (mobileMenuBtn) mobileMenuBtn.innerHTML = Icons.get('menu');
    const desktopCollapseBtn = document.getElementById('desktopCollapseBtn');
    if (desktopCollapseBtn) desktopCollapseBtn.innerHTML = Icons.get('panelLeft');
    const sidebarCloseBtn = document.getElementById('sidebarCloseBtn');
    if (sidebarCloseBtn) sidebarCloseBtn.innerHTML = Icons.get('x');

    // Live formatted date in header
    const liveDateEl = document.getElementById('liveDateText');
    if (liveDateEl) {
      liveDateEl.textContent = new Date().toLocaleDateString('en-US', {
        weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
      });
    }

    // Load store
    Store.load();

    // Navigation click handlers
    document.querySelectorAll('[data-route]').forEach(el => {
      el.addEventListener('click', e => {
        e.preventDefault();
        navigate(el.getAttribute('data-route'));
      });
    });

    window.addEventListener('hashchange', () => {
      const h = window.location.hash.replace('#', '');
      if (routes[h] && h !== currentRoute) navigate(h);
    });

    // Sidebar controls
    const shell = document.getElementById('appShell');
    mobileMenuBtn?.addEventListener('click', () => shell.classList.add('mobile-open'));
    sidebarCloseBtn?.addEventListener('click', closeMobileSidebar);
    document.getElementById('sidebarBackdrop')?.addEventListener('click', closeMobileSidebar);
    desktopCollapseBtn?.addEventListener('click', () => {
      shell.classList.toggle('sidebar-collapsed');
    });

    // Quick Add dropdown
    const quickBtn = document.getElementById('quickAddBtn');
    const quickMenu = document.getElementById('quickAddMenu');
    quickBtn?.addEventListener('click', e => {
      e.stopPropagation();
      const willOpen = quickMenu.hidden;
      closeAllDropdowns();
      quickMenu.hidden = !willOpen;
    });
    document.querySelectorAll('[data-quick-action]').forEach(btn => {
      btn.addEventListener('click', () => handleQuickAction(btn.getAttribute('data-quick-action')));
    });

    // Notifications dropdown
    const notifBtn = document.getElementById('notifBtn');
    const notifMenu = document.getElementById('notifMenu');
    notifBtn?.addEventListener('click', e => {
      e.stopPropagation();
      const willOpen = notifMenu.hidden;
      closeAllDropdowns();
      notifMenu.hidden = !willOpen;
    });
    document.getElementById('clearNotifBtn')?.addEventListener('click', () => {
      Store.markNotificationsRead();
      updateChromeStats();
      UI.toast('Alerts marked as read', 'info');
    });

    // Reset Demo Data button
    document.getElementById('resetDemoBtn')?.addEventListener('click', async () => {
      const ok = await UI.confirm({
        title: 'Reset Demo Data',
        message: 'Restore the default sample patients, doctors, appointments, departments, and invoices? Current local changes will be replaced.',
        confirmText: 'Reset Data',
        variant: 'warning'
      });
      if (ok) {
        Store.resetDemoData();
        UI.toast('Demo data restored successfully', 'success');
        refreshCurrentView();
      }
    });

    // Global Search
    setupGlobalSearch();

    // Click outside to close dropdowns
    document.addEventListener('click', e => {
      if (!e.target.closest('.dropdown-wrap') && !e.target.closest('.global-search')) {
        closeAllDropdowns();
      }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        const confirmOverlay = document.getElementById('confirmOverlay');
        if (confirmOverlay && !confirmOverlay.hidden) {
          UI.closeConfirm(false);
        } else {
          UI.closeModal();
          closeAllDropdowns();
          closeMobileSidebar();
        }
      } else if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        const search = document.getElementById('globalSearchInput');
        if (search && search.offsetParent !== null) {
          e.preventDefault();
          search.focus();
        }
      }
    });

    // Sync chrome stats when store updates
    window.addEventListener('hms:data-changed', updateChromeStats);

    // Boot initial route
    const initial = window.location.hash.replace('#', '');
    navigate(routes[initial] ? initial : 'dashboard');
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    navigate,
    refreshCurrentView,
    handleQuickAction
  };
})();

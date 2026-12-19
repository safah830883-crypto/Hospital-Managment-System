/* ==========================================================================
   MedCare HMS — Shared UI Helpers (Toast, Modal, Confirm, Formatting, CSV)
   ========================================================================== */

window.UI = (function () {
  const AVATAR_GRADIENTS = [
    'linear-gradient(135deg, #0284C7, #38BDF8)',
    'linear-gradient(135deg, #0D9488, #2DD4BF)',
    'linear-gradient(135deg, #2563EB, #60A5FA)',
    'linear-gradient(135deg, #0369A1, #0EA5E9)',
    'linear-gradient(135deg, #4F46E5, #818CF8)',
    'linear-gradient(135deg, #0891B2, #22D3EE)'
  ];

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function initials(name) {
    const cleaned = String(name || 'U').replace(/^Dr\.\s*/i, '').trim();
    const parts = cleaned.split(/\s+/).filter(Boolean);
    if (!parts.length) return 'U';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function avatarBg(seed) {
    const str = String(seed || '');
    let hash = 0;
    for (let i = 0; i < str.length; i++) hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
    return AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length];
  }

  function renderAvatar(name, seed, large) {
    return `<div class="avatar${large ? ' avatar-lg' : ''}" style="background:${avatarBg(seed || name)}">${escapeHtml(initials(name))}</div>`;
  }

  function formatCurrency(amount) {
    const num = Number(amount) || 0;
    return '$' + num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function formatDate(dateStr) {
    if (!dateStr) return '—';
    const d = dateStr.length === 10 ? new Date(dateStr + 'T00:00:00') : new Date(dateStr);
    if (isNaN(d.getTime())) return escapeHtml(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function formatTime(time24) {
    if (!time24) return '—';
    const parts = String(time24).split(':');
    if (parts.length < 2) return escapeHtml(time24);
    let h = parseInt(parts[0], 10);
    const m = parts[1];
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h}:${m} ${ampm}`;
  }

  function timeAgo(isoStr) {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return '';
    const diffSec = Math.floor((Date.now() - d.getTime()) / 1000);
    if (diffSec < 60) return 'Just now';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    const days = Math.floor(diffSec / 86400);
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days}d ago`;
    return formatDate(isoStr);
  }

  function statusBadge(status) {
    const map = {
      'Admitted': 'badge-info',
      'Outpatient': 'badge-teal',
      'Discharged': 'badge-neutral',
      'Emergency': 'badge-danger',
      'Available': 'badge-success',
      'In Consultation': 'badge-info',
      'On Leave': 'badge-warning',
      'Scheduled': 'badge-info',
      'Confirmed': 'badge-teal',
      'Completed': 'badge-success',
      'Cancelled': 'badge-danger',
      'Paid': 'badge-success',
      'Pending': 'badge-warning',
      'Partial': 'badge-purple',
      'Overdue': 'badge-danger'
    };
    const cls = map[status] || 'badge-neutral';
    return `<span class="badge ${cls}">${escapeHtml(status || 'Unknown')}</span>`;
  }

  function deptOptions(selected) {
    return Store.getDepartments()
      .map(d => `<option value="${escapeHtml(d.name)}"${d.name === selected ? ' selected' : ''}>${escapeHtml(d.name)}</option>`)
      .join('');
  }

  function doctorOptions(selected, departmentFilter) {
    const docs = Store.getDoctors().filter(d => !departmentFilter || d.department === departmentFilter);
    const list = docs.length ? docs : Store.getDoctors();
    return list
      .map(d => `<option value="${escapeHtml(d.id)}"${d.id === selected ? ' selected' : ''}>${escapeHtml(d.name)} — ${escapeHtml(d.specialization)}</option>`)
      .join('');
  }

  function patientOptions(selected) {
    return Store.getPatients()
      .map(p => `<option value="${escapeHtml(p.id)}"${p.id === selected ? ' selected' : ''}>${escapeHtml(p.name)} (${escapeHtml(p.id)})</option>`)
      .join('');
  }

  function emptyState(iconName, title, text, actionHtml) {
    return `
      <div class="empty-state">
        <div class="empty-icon">${Icons.get(iconName)}</div>
        <h3 class="empty-title">${escapeHtml(title)}</h3>
        <p class="empty-text">${escapeHtml(text)}</p>
        ${actionHtml || ''}
      </div>
    `;
  }

  // Toast notifications
  function toast(message, type) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const t = type || 'success';
    const iconName = t === 'error' ? 'xCircle' : t === 'warning' ? 'alertTriangle' : t === 'info' ? 'info' : 'checkCircle';
    const el = document.createElement('div');
    el.className = `toast ${t}`;
    el.innerHTML = `${Icons.get(iconName)}<span>${escapeHtml(message)}</span>`;
    container.appendChild(el);
    setTimeout(() => {
      el.classList.add('out');
      setTimeout(() => el.remove(), 220);
    }, 3200);
  }

  // Modal controller
  let activeModalCleanup = null;

  function openModal({ title, subtitle, body, footer, size, onMount, onClose }) {
    const overlay = document.getElementById('modalOverlay');
    const dialog = document.getElementById('modalDialog');
    const titleEl = document.getElementById('modalTitle');
    const subEl = document.getElementById('modalSubtitle');
    const bodyEl = document.getElementById('modalBody');
    const footerEl = document.getElementById('modalFooter');

    if (activeModalCleanup) {
      activeModalCleanup();
      activeModalCleanup = null;
    }

    dialog.className = 'modal-dialog' + (size === 'lg' ? ' modal-lg' : size === 'sm' ? ' modal-sm' : '');
    titleEl.textContent = title || '';
    if (subtitle) {
      subEl.textContent = subtitle;
      subEl.hidden = false;
    } else {
      subEl.hidden = true;
    }

    bodyEl.innerHTML = body || '';
    if (footer) {
      footerEl.innerHTML = footer;
      footerEl.hidden = false;
    } else {
      footerEl.innerHTML = '';
      footerEl.hidden = true;
    }

    Icons.hydrate(dialog);
    overlay.hidden = false;
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    if (typeof onClose === 'function') activeModalCleanup = onClose;
    if (typeof onMount === 'function') onMount(dialog);

    // Focus first interactive input if available
    const firstInput = bodyEl.querySelector('input:not([type="hidden"]), select, textarea');
    if (firstInput) setTimeout(() => firstInput.focus(), 60);
  }

  function closeModal() {
    const overlay = document.getElementById('modalOverlay');
    if (!overlay || overlay.hidden) return;
    overlay.hidden = true;
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (activeModalCleanup) {
      const fn = activeModalCleanup;
      activeModalCleanup = null;
      fn();
    }
  }

  // Confirm modal
  let confirmResolve = null;

  function confirm({ title, message, confirmText, cancelText, variant }) {
    return new Promise(resolve => {
      const overlay = document.getElementById('confirmOverlay');
      const iconEl = document.getElementById('confirmIcon');
      const titleEl = document.getElementById('confirmTitle');
      const msgEl = document.getElementById('confirmMessage');
      const okBtn = document.getElementById('confirmOkBtn');
      const cancelBtn = document.getElementById('confirmCancelBtn');

      const v = variant || 'danger';
      iconEl.className = 'confirm-icon' + (v === 'warning' ? ' warning' : v === 'info' ? ' info' : '');
      iconEl.innerHTML = Icons.get(v === 'info' ? 'info' : 'alertTriangle');
      titleEl.textContent = title || 'Are you sure?';
      msgEl.textContent = message || 'This action cannot be undone.';
      okBtn.textContent = confirmText || 'Confirm';
      okBtn.className = 'btn ' + (v === 'info' ? 'btn-primary' : v === 'warning' ? 'btn-primary' : 'btn-danger');
      cancelBtn.textContent = cancelText || 'Cancel';

      confirmResolve = resolve;
      overlay.hidden = false;
      overlay.setAttribute('aria-hidden', 'false');
      okBtn.focus();
    });
  }

  function closeConfirm(result) {
    const overlay = document.getElementById('confirmOverlay');
    if (!overlay || overlay.hidden) return;
    overlay.hidden = true;
    overlay.setAttribute('aria-hidden', 'true');
    if (confirmResolve) {
      const r = confirmResolve;
      confirmResolve = null;
      r(result);
    }
  }

  function exportCSV(filename, headers, rows) {
    const esc = val => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const csv = [headers.map(esc).join(','), ...rows.map(r => r.map(esc).join(','))].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast(`Exported ${filename}`, 'success');
  }

  function printModalSheet() {
    document.body.classList.add('printing-modal');
    window.print();
    setTimeout(() => document.body.classList.remove('printing-modal'), 300);
  }

  // Bind global modal / confirm close handlers once DOM ready
  document.addEventListener('DOMContentLoaded', () => {
    const modalOverlay = document.getElementById('modalOverlay');
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    if (modalCloseBtn) {
      modalCloseBtn.innerHTML = Icons.get('x');
      modalCloseBtn.addEventListener('click', closeModal);
    }
    if (modalOverlay) {
      modalOverlay.addEventListener('click', e => {
        if (e.target === modalOverlay) closeModal();
      });
    }

    const confirmOverlay = document.getElementById('confirmOverlay');
    const okBtn = document.getElementById('confirmOkBtn');
    const cancelBtn = document.getElementById('confirmCancelBtn');
    if (okBtn) okBtn.addEventListener('click', () => closeConfirm(true));
    if (cancelBtn) cancelBtn.addEventListener('click', () => closeConfirm(false));
    if (confirmOverlay) {
      confirmOverlay.addEventListener('click', e => {
        if (e.target === confirmOverlay) closeConfirm(false);
      });
    }
  });

  return {
    escapeHtml,
    initials,
    avatarBg,
    renderAvatar,
    formatCurrency,
    formatDate,
    formatTime,
    timeAgo,
    statusBadge,
    deptOptions,
    doctorOptions,
    patientOptions,
    emptyState,
    toast,
    openModal,
    closeModal,
    confirm,
    closeConfirm,
    exportCSV,
    printModalSheet
  };
})();

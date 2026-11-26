Shell.init({ page: 'applications', title: 'Job Applications' });

let editingId = null;
let currentView = 'table';
let searchQuery = '';

const STATUS_LABEL = { saved: 'Saved', applied: 'Applied', interview: 'Interview', offer: 'Offer', rejected: 'Rejected' };

function renderAll() {
  const apps = Store.getApplications().filter(a =>
    !searchQuery || a.company.toLowerCase().includes(searchQuery) || a.title.toLowerCase().includes(searchQuery));

  document.getElementById('stat-total').textContent = apps.length;
  document.getElementById('stat-saved').textContent = apps.filter(a => a.status === 'saved').length;
  document.getElementById('stat-applied').textContent = apps.filter(a => a.status === 'applied').length;
  document.getElementById('stat-interview').textContent = apps.filter(a => a.status === 'interview').length;
  document.getElementById('stat-offer').textContent = apps.filter(a => a.status === 'offer').length;
  document.getElementById('stat-rejected').textContent = apps.filter(a => a.status === 'rejected').length;

  const emptyWrap = document.getElementById('appsEmptyState');
  const hasApps = apps.length > 0;
  document.getElementById('tableView').style.display = hasApps && currentView === 'table' ? 'block' : 'none';
  document.getElementById('kanbanView').style.display = hasApps && currentView === 'kanban' ? 'flex' : 'none';
  emptyWrap.innerHTML = hasApps ? '' : `
    <div class="empty-state">
      <div class="empty-state-icon"><i class="bi bi-briefcase"></i></div>
      <h3>No applications tracked yet</h3>
      <p>Add a job you're applying to and CareerHub will help you track it end to end.</p>
      <div class="empty-state-actions">
        <button class="btn btn-primary btn-sm" onclick="document.getElementById('addAppBtn').click()">Add application</button>
      </div>
    </div>`;

  if (hasApps && currentView === 'table') renderTable(apps);
  if (hasApps && currentView === 'kanban') renderKanban(apps);
}

function renderTable(apps) {
  document.getElementById('appTableBody').innerHTML = apps.map(a => `
    <tr>
      <td class="fw-bold">${esc(a.company)}</td>
      <td>${esc(a.title)}</td>
      <td class="text-soft">${esc(a.location)}</td>
      <td class="text-soft">${formatDate(a.dateApplied)}</td>
      <td><span class="badge-pill status-${a.status}">${STATUS_LABEL[a.status]}</span></td>
      <td class="text-soft">${esc(a.nextStep || '—')}</td>
      <td><button class="btn btn-ai-outline btn-sm" onclick="openInsights('${a.id}')"><i class="bi bi-stars"></i></button></td>
      <td>
        <div class="dropdown">
          <button class="icon-btn" data-bs-toggle="dropdown"><i class="bi bi-three-dots-vertical"></i></button>
          <ul class="dropdown-menu dropdown-menu-end">
            <li><a class="dropdown-item" href="#" onclick="editApp('${a.id}'); return false;">Edit</a></li>
            <li><a class="dropdown-item text-danger" href="#" onclick="deleteApp('${a.id}'); return false;">Delete</a></li>
          </ul>
        </div>
      </td>
    </tr>`).join('');
}

function renderKanban(apps) {
  const columns = ['saved', 'applied', 'interview', 'offer', 'rejected'];
  document.getElementById('kanbanView').innerHTML = columns.map(col => `
    <div class="kanban-col">
      <div class="kanban-col-head"><span>${STATUS_LABEL[col]}</span><span>${apps.filter(a => a.status === col).length}</span></div>
      ${apps.filter(a => a.status === col).map(a => `
        <div class="kanban-card">
          <div class="fw-bold">${esc(a.company)}</div>
          <div class="text-soft" style="font-size:12px; margin-bottom:6px;">${esc(a.title)}</div>
          <div class="d-flex justify-content-between align-items-center">
            <span class="text-faint" style="font-size:11px;">${formatDate(a.dateApplied)}</span>
            <button class="btn btn-ghost btn-sm" onclick="editApp('${a.id}')"><i class="bi bi-pencil"></i></button>
          </div>
        </div>`).join('') || '<div class="text-faint" style="font-size:12px;">No applications</div>'}
    </div>`).join('');
}

document.getElementById('viewToggle').addEventListener('click', (e) => {
  const btn = e.target.closest('.pill-tab'); if (!btn) return;
  document.querySelectorAll('#viewToggle .pill-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  currentView = btn.dataset.view;
  renderAll();
});

document.getElementById('appSearch').addEventListener('input', (e) => { searchQuery = e.target.value.toLowerCase(); renderAll(); });

document.getElementById('addAppBtn').addEventListener('click', () => openAppModal());
function editApp(id) { openAppModal(Store.getApplications().find(a => a.id === id)); }
function deleteApp(id) { if (confirm('Delete this application?')) { Store.deleteApplication(id); renderAll(); Toast.show('Application deleted'); } }

function openAppModal(app) {
  editingId = app ? app.id : null;
  document.getElementById('appModalTitle').textContent = app ? 'Edit application' : 'Add application';
  document.getElementById('am-company').value = app ? app.company : '';
  document.getElementById('am-title').value = app ? app.title : '';
  document.getElementById('am-url').value = app ? (app.url || '') : '';
  document.getElementById('am-location').value = app ? app.location : '';
  document.getElementById('am-date').value = app ? app.dateApplied.slice(0, 10) : new Date().toISOString().slice(0, 10);
  document.getElementById('am-status').value = app ? app.status : 'saved';
  document.getElementById('am-jd').value = app ? app.jobDescription : '';
  document.getElementById('am-notes').value = app ? app.notes : '';
  document.getElementById('jdAnalysisResults').innerHTML = '';
  bootstrap.Modal.getOrCreateInstance(document.getElementById('appModal')).show();
}

document.getElementById('saveAppBtn').addEventListener('click', () => {
  const app = {
    id: editingId || 'app' + Date.now(),
    company: document.getElementById('am-company').value.trim(),
    title: document.getElementById('am-title').value.trim(),
    url: document.getElementById('am-url').value.trim(),
    location: document.getElementById('am-location').value.trim(),
    dateApplied: new Date(document.getElementById('am-date').value).toISOString(),
    status: document.getElementById('am-status').value,
    jobDescription: document.getElementById('am-jd').value.trim(),
    notes: document.getElementById('am-notes').value.trim(),
    nextStep: document.getElementById('am-status').value === 'interview' ? 'Prepare for interview' : ''
  };
  if (!app.company || !app.title) { Toast.show('Company and job title are required', 'error'); return; }
  Store.upsertApplication(app);
  bootstrap.Modal.getInstance(document.getElementById('appModal')).hide();
  renderAll();
  Toast.show('Application saved');
});

document.getElementById('analyzeJdBtn').addEventListener('click', async () => {
  const jd = document.getElementById('am-jd').value.trim();
  if (!jd) return Toast.show('Paste a job description first', 'error');
  const box = document.getElementById('jdAnalysisResults');
  box.innerHTML = aiLoadingHtml('Analyzing the job description…');
  const r = await AIService.analyzeJobDescription(jd);
  box.innerHTML = `
    <div class="ai-review-block"><div class="ai-review-head">Job description analysis</div><div style="padding:14px;">
      <div class="mb-2"><strong style="font-size:var(--text-sm);">Key responsibilities:</strong> ${r.keyResponsibilities.map(esc).join(', ')}</div>
      <div class="mb-2"><strong style="font-size:var(--text-sm);">Required skills:</strong> ${r.requiredSkills.map(esc).join(', ')}</div>
      <div class="mb-2"><strong style="font-size:var(--text-sm);">Preparation areas:</strong></div>
      <ul style="font-size:var(--text-sm); padding-left:18px;">${r.preparationAreas.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
    </div></div>`;
});

function openInsights(id) {
  const app = Store.getApplications().find(a => a.id === id);
  const body = document.getElementById('insightsModalBody');
  body.innerHTML = aiLoadingHtml('Preparing suggestions…');
  bootstrap.Modal.getOrCreateInstance(document.getElementById('insightsModal')).show();
  setTimeout(async () => {
    const r = await AIService.analyzeJobDescription(app.jobDescription || app.title);
    body.innerHTML = `
      <p class="text-soft mb-3">Insights for <strong>${esc(app.title)}</strong> at <strong>${esc(app.company)}</strong>:</p>
      <div class="mb-3"><strong style="font-size:var(--text-sm);">Suggested CV:</strong> <span class="badge-pill badge-neutral">CV — Software Developer</span></div>
      <div class="mb-3"><strong style="font-size:var(--text-sm);">Cover letter focus:</strong> Emphasize experience relevant to ${r.requiredSkills.slice(0, 2).join(', ') || 'this role'}.</div>
      <div class="mb-2"><strong style="font-size:var(--text-sm);">Preparation checklist:</strong></div>
      <ul style="font-size:var(--text-sm); padding-left:18px;">${r.preparationAreas.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
      <div class="d-flex gap-2 mt-3">
        <button class="btn btn-secondary btn-sm" onclick="location.href='cover-letter.html'">Draft cover letter</button>
        <button class="btn btn-secondary btn-sm" onclick="location.href='interview-prep.html'">Prepare for interview</button>
      </div>`;
  }, 800);
}

function esc(str) { const d = document.createElement('div'); d.textContent = str == null ? '' : str; return d.innerHTML; }
function aiLoadingHtml(text) { return `<div class="ai-loading"><div class="ai-dot-pulse"><span></span><span></span><span></span></div> ${text}</div>`; }

renderAll();

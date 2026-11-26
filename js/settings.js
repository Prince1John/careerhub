Shell.init({ page: 'settings', title: 'Settings' });

let prefs = Store.getPrefs();
const profile = Store.getProfile();
let activeSection = 'account';

document.getElementById('settingsNav').addEventListener('click', (e) => {
  const btn = e.target.closest('.settings-nav-item'); if (!btn) return;
  document.querySelectorAll('.settings-nav-item').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  activeSection = btn.dataset.section;
  renderSection();
});

function renderSection() {
  const el = document.getElementById('settingsContent');
  switch (activeSection) {
    case 'account': el.innerHTML = accountSection(); bindAccount(); break;
    case 'password': el.innerHTML = passwordSection(); break;
    case 'notifications': el.innerHTML = notificationsSection(); bindNotifications(); break;
    case 'appearance': el.innerHTML = appearanceSection(); break;
    case 'privacy': el.innerHTML = privacySection(); bindPrivacy(); break;
    case 'ai': el.innerHTML = aiSection(); bindAi(); break;
    case 'danger': el.innerHTML = dangerSection(); bindDanger(); break;
  }
}

function accountSection() {
  return `
    <div class="card">
      <h2 class="card-title mb-3">Account information</h2>
      <div class="row g-3">
        <div class="col-md-6 field-group mb-0"><label class="field-label">Full name</label><input class="form-control" id="s-name" value="${esc(profile.firstName + ' ' + profile.lastName)}"></div>
        <div class="col-md-6 field-group mb-0"><label class="field-label">Email</label><input class="form-control" id="s-email" value="${esc(profile.email)}"></div>
      </div>
      <button class="btn btn-primary mt-3" id="saveAccountBtn">Save changes</button>
    </div>`;
}
function bindAccount() {
  document.getElementById('saveAccountBtn').addEventListener('click', () => {
    const [first, ...rest] = document.getElementById('s-name').value.split(' ');
    profile.firstName = first; profile.lastName = rest.join(' ');
    profile.email = document.getElementById('s-email').value;
    Store.saveProfile(profile); Toast.show('Account updated');
  });
}

function passwordSection() {
  return `
    <div class="card">
      <h2 class="card-title mb-3">Password</h2>
      <div class="field-group"><label class="field-label">Current password</label><input type="password" class="form-control" value="••••••••"></div>
      <div class="field-group"><label class="field-label">New password</label><input type="password" class="form-control" placeholder="Enter a new password"></div>
      <button class="btn btn-primary">Update password</button>
      <p class="text-faint mt-3" style="font-size:12px;">This is a prototype — no password is actually changed.</p>
    </div>`;
}

function notificationsSection() {
  return `
    <div class="card">
      <h2 class="card-title mb-3">Notifications</h2>
      <div class="toggle-row"><span>Email notifications for application updates</span>${switchHtml('n-email', prefs.emailNotifications)}</div>
      <div class="toggle-row"><span>Product updates and tips</span>${switchHtml('n-updates', prefs.productUpdates)}</div>
    </div>`;
}
function bindNotifications() {
  document.getElementById('n-email').addEventListener('change', (e) => { prefs.emailNotifications = e.target.checked; Store.savePrefs(prefs); });
  document.getElementById('n-updates').addEventListener('change', (e) => { prefs.productUpdates = e.target.checked; Store.savePrefs(prefs); });
}

function appearanceSection() {
  return `
    <div class="card">
      <h2 class="card-title mb-3">Appearance</h2>
      <label class="field-label">Theme</label>
      <select class="form-select" style="max-width:240px;"><option>Light</option><option disabled>Dark (coming soon)</option></select>
      <p class="text-faint mt-3" style="font-size:12px;">CareerHub currently ships with a light, high-contrast interface designed for readability.</p>
    </div>`;
}

function privacySection() {
  return `
    <div class="card">
      <h2 class="card-title mb-3">Data &amp; privacy</h2>
      <p class="text-soft" style="font-size:var(--text-sm);">All your data in this prototype — profile, documents, applications, and AI conversations — is stored locally in your browser using local storage. Nothing is sent to a server.</p>
      <button class="btn btn-secondary" id="exportDataBtn"><i class="bi bi-download"></i> Export my data</button>
    </div>`;
}
function bindPrivacy() {
  document.getElementById('exportDataBtn').addEventListener('click', () => {
    const data = {
      profile: Store.getProfile(),
      documents: Store.getDocuments(),
      applications: Store.getApplications(),
      interviews: Store.getInterviews()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'careerhub-data.json';
    a.click();
    Toast.show('Data exported');
  });
}

function aiSection() {
  return `
    <div class="card">
      <div class="d-flex align-items-center gap-2 mb-3"><i class="bi bi-stars" style="color:var(--ai)"></i><h2 class="card-title mb-0">AI preferences</h2></div>
      <div class="toggle-row"><span>Enable AI suggestions</span>${switchHtml('ai-suggestions', prefs.aiSuggestionsEnabled)}</div>
      <div class="toggle-row"><span>Show AI assistant button</span>${switchHtml('ai-button', prefs.showAiButton)}</div>
      <div class="toggle-row"><span>Save AI conversations locally</span>${switchHtml('ai-save', prefs.saveAiConversations)}</div>
      <div class="toggle-row"><span>Allow AI to use Career Profile context</span>${switchHtml('ai-context', prefs.aiUseProfileContext)}</div>
      <div class="toggle-row"><span>Show AI safety reminders</span>${switchHtml('ai-safety', prefs.showAiSafetyReminders)}</div>
      <button class="btn btn-secondary mt-3" id="clearAiHistoryBtn"><i class="bi bi-trash"></i> Clear AI conversation history</button>
      <div class="ai-disclaimer mt-3"><i class="bi bi-info-circle"></i> ${AIService.disclaimer}</div>
    </div>`;
}
function switchHtml(id, checked) {
  return `<div class="form-check form-switch mb-0"><input class="form-check-input" type="checkbox" id="${id}" ${checked ? 'checked' : ''}></div>`;
}
function bindAi() {
  document.getElementById('ai-suggestions').addEventListener('change', (e) => { prefs.aiSuggestionsEnabled = e.target.checked; Store.savePrefs(prefs); });
  document.getElementById('ai-button').addEventListener('change', (e) => { prefs.showAiButton = e.target.checked; Store.savePrefs(prefs); Toast.show('Refresh other pages to see this change take effect'); });
  document.getElementById('ai-save').addEventListener('change', (e) => { prefs.saveAiConversations = e.target.checked; Store.savePrefs(prefs); });
  document.getElementById('ai-context').addEventListener('change', (e) => { prefs.aiUseProfileContext = e.target.checked; Store.savePrefs(prefs); });
  document.getElementById('ai-safety').addEventListener('change', (e) => { prefs.showAiSafetyReminders = e.target.checked; Store.savePrefs(prefs); });
  document.getElementById('clearAiHistoryBtn').addEventListener('click', () => { Store.saveConversations([]); Toast.show('AI conversation history cleared'); });
}

function dangerSection() {
  return `
    <div class="card" style="border-color:var(--danger-border);">
      <h2 class="card-title mb-2" style="color:var(--danger);">Delete account</h2>
      <p class="text-soft" style="font-size:var(--text-sm);">This permanently deletes your profile, documents, applications, and preferences stored in this browser. This cannot be undone.</p>
      <button class="btn btn-danger-outline" id="deleteAllBtn"><i class="bi bi-trash"></i> Delete all my data</button>
    </div>`;
}
function bindDanger() {
  document.getElementById('deleteAllBtn').addEventListener('click', () => {
    if (!confirm('This will permanently delete all local data. Continue?')) return;
    Store.resetAll();
    Toast.show('All data reset');
    setTimeout(() => location.href = 'dashboard.html', 800);
  });
}

function esc(str) { const d = document.createElement('div'); d.textContent = str == null ? '' : str; return d.innerHTML; }

renderSection();

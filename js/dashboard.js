Shell.init({ page: 'dashboard', title: 'Dashboard' });

(function renderDashboard() {
  const profile = Store.getProfile();
  const docs = Store.getDocuments();
  const apps = Store.getApplications();
  const interviews = Store.getInterviews();

  document.getElementById('greeting').textContent = `Good morning, ${profile.firstName}`;

  const pct = Store.profileCompletion();
  document.getElementById('profileCompletionValue').textContent = pct + '%';
  document.getElementById('profileTrend').innerHTML = pct >= 80
    ? '<i class="bi bi-arrow-up-short"></i> Strong'
    : '<i class="bi bi-arrow-up-short"></i> In progress';

  document.getElementById('docsCount').textContent = docs.length;
  document.getElementById('docsSub').textContent = docs.length
    ? `${docs.filter(d => d.type === 'cv').length} CV · ${docs.filter(d => d.type === 'resume').length} resume · ${docs.filter(d => d.type === 'cover-letter').length} letter`
    : 'No documents yet';

  document.getElementById('appsCount').textContent = apps.length;
  document.getElementById('appsSub').textContent = apps.length ? `${apps.filter(a => a.status === 'applied' || a.status === 'interview').length} active` : 'No applications yet';

  document.getElementById('interviewsCount').textContent = interviews.length;
  document.getElementById('interviewsSub').textContent = interviews.length ? `Next: ${formatDate(interviews[0].date)}` : 'None scheduled';

  // Continue working
  const cw = document.getElementById('continueWorkingList');
  if (!docs.length) {
    cw.innerHTML = emptyStateHtml({
      icon: 'bi-file-earmark-plus',
      title: 'No documents yet',
      body: 'Create your first CV to get started — you can build a resume and cover letter from the same profile.',
      primary: { label: 'Create a document', href: 'cv-builder.html' },
      secondary: { label: 'Ask AI for help', id: 'emptyDocAiBtn' }
    });
  } else {
    cw.innerHTML = docs.slice(0, 3).map(docCardHtml).join('');
  }

  // Progress checklist
  const checklist = [
    { label: 'Add personal information', done: !!(profile.firstName && profile.email) },
    { label: 'Add work experience', done: profile.experience && profile.experience.length > 0 },
    { label: 'Add education', done: profile.education && profile.education.length > 0 },
    { label: 'Add skills', done: profile.skills && profile.skills.length >= 3 },
    { label: 'Create your first CV', done: docs.some(d => d.type === 'cv') },
    { label: 'Run an ATS check', done: docs.some(d => d.aiReview === 'reviewed') },
    { label: 'Practice an interview answer', done: Object.keys(Store.getInterviewAnswers()).length > 0 }
  ];
  document.getElementById('progressChecklist').innerHTML = checklist.map(c => `
    <div class="check-row ${c.done ? 'done' : ''}">
      <div class="check-mark"><i class="bi bi-check"></i></div>
      <div class="check-label">${c.label}</div>
    </div>`).join('');

  // Application stats + chart
  const total = apps.length;
  const interviewCt = apps.filter(a => a.status === 'interview').length;
  const offers = apps.filter(a => a.status === 'offer').length;
  const rejected = apps.filter(a => a.status === 'rejected').length;
  document.getElementById('statTotal').textContent = total;
  document.getElementById('statInterviews').textContent = interviewCt;
  document.getElementById('statOffers').textContent = offers;
  document.getElementById('statRejected').textContent = rejected;

  const buckets = [
    { label: 'Saved', count: apps.filter(a => a.status === 'saved').length, color: 'var(--ink-faint)' },
    { label: 'Applied', count: apps.filter(a => a.status === 'applied').length, color: 'var(--info)' },
    { label: 'Interview', count: interviewCt, color: 'var(--ai)' },
    { label: 'Offer', count: offers, color: 'var(--success)' },
    { label: 'Rejected', count: rejected, color: 'var(--danger)' }
  ];
  const max = Math.max(1, ...buckets.map(b => b.count));
  document.getElementById('statusBarChart').innerHTML = buckets.map(b => `
    <div class="d-flex flex-column align-items-center flex-grow-1" style="height:100%;">
      <div class="flex-grow-1 d-flex align-items-end" style="width:100%;">
        <div style="width:100%; border-radius:6px 6px 0 0; background:${b.color}; height:${Math.max(6, (b.count / max) * 100)}%;"></div>
      </div>
      <div style="font-size:11px; font-weight:700; color:var(--ink-faint); margin-top:6px;">${b.label}</div>
      <div style="font-size:12px; font-weight:800; font-family:var(--font-display);">${b.count}</div>
    </div>`).join('');

  // Upcoming interviews
  const ivWrap = document.getElementById('upcomingInterviews');
  if (!interviews.length) {
    ivWrap.innerHTML = emptyStateHtml({
      icon: 'bi-calendar-x',
      title: 'No interviews scheduled',
      body: 'When you schedule an interview from a job application, it will appear here.',
      primary: { label: 'View applications', href: 'applications.html' }
    }, true);
  } else {
    ivWrap.innerHTML = interviews.map(iv => `
      <div class="card" style="padding:14px; margin-bottom:10px;">
        <div class="fw-bold" style="font-size:var(--text-sm);">${iv.company}</div>
        <div class="text-soft" style="font-size:var(--text-xs); margin-bottom:8px;">${iv.role}</div>
        <div class="d-flex align-items-center gap-2 text-faint" style="font-size:12px; margin-bottom:10px;">
          <i class="bi bi-calendar3"></i> ${formatDate(iv.date)} · ${iv.time}
        </div>
        <div class="badge-pill badge-neutral mb-3">${iv.type}</div>
        <div class="d-flex gap-2">
          <button class="btn btn-secondary btn-sm flex-grow-1" onclick="location.href='interview-prep.html'">Prepare</button>
          <button class="btn btn-ai-outline btn-sm" onclick="location.href='interview-prep.html'"><i class="bi bi-stars"></i></button>
        </div>
      </div>`).join('');
  }

  // Wire prompt chips + ai buttons
  document.querySelectorAll('#dashboardRoot .ai-prompt-chip, .ai-prompt-chip[data-prompt]').forEach(btn => {
    btn.addEventListener('click', () => {
      Shell.openAiPanel();
    });
  });
  const askWhatNext = document.getElementById('askAiWhatNextBtn');
  if (askWhatNext) askWhatNext.addEventListener('click', () => Shell.openAiPanel());
  const askWhy = document.getElementById('askWhyBtn');
  if (askWhy) askWhy.addEventListener('click', () => Shell.openAiPanel());
  const dismiss = document.getElementById('dismissSuggestionBtn');
  if (dismiss) dismiss.addEventListener('click', (e) => { e.target.closest('.ai-callout').style.display = 'none'; Toast.show('Suggestion dismissed'); });
})();

function docCardHtml(doc) {
  const iconClass = doc.type === 'cv' ? 'cv' : doc.type === 'resume' ? 'resume' : 'letter';
  const icon = doc.type === 'cv' ? 'bi-file-earmark-text' : doc.type === 'resume' ? 'bi-file-earmark-person' : 'bi-envelope-paper';
  const editHref = doc.type === 'cv' ? 'cv-builder.html' : doc.type === 'resume' ? 'resume-builder.html' : 'cover-letter.html';
  return `
    <div class="doc-card">
      <div class="doc-icon ${iconClass}"><i class="bi ${icon}"></i></div>
      <div class="doc-meta">
        <div class="doc-name">${doc.name}</div>
        <div class="doc-sub">Edited ${timeAgo(doc.lastEdited)} · <span class="badge-pill badge-neutral">${doc.status}</span></div>
      </div>
      <div class="doc-actions">
        <button class="btn btn-secondary btn-sm" onclick="location.href='${editHref}'">Continue</button>
        <button class="btn btn-ai-outline btn-sm" onclick="location.href='${editHref}'"><i class="bi bi-stars"></i></button>
        <div class="dropdown">
          <button class="icon-btn" data-bs-toggle="dropdown" aria-label="More actions"><i class="bi bi-three-dots-vertical"></i></button>
          <ul class="dropdown-menu dropdown-menu-end">
            <li><a class="dropdown-item" href="#">Duplicate</a></li>
            <li><a class="dropdown-item" href="#">Rename</a></li>
            <li><a class="dropdown-item text-danger" href="#">Delete</a></li>
          </ul>
        </div>
      </div>
    </div>`;
}

function emptyStateHtml({ icon, title, body, primary, secondary }, compact) {
  return `
    <div class="empty-state" style="${compact ? 'padding:28px 16px;' : ''}">
      <div class="empty-state-icon"><i class="bi ${icon}"></i></div>
      <h3>${title}</h3>
      <p>${body}</p>
      <div class="empty-state-actions">
        ${primary ? `<button class="btn btn-primary btn-sm" onclick="location.href='${primary.href}'">${primary.label}</button>` : ''}
        ${secondary ? `<button class="btn btn-ai-outline btn-sm" id="${secondary.id || ''}" onclick="Shell.openAiPanel()">${secondary.label}</button>` : ''}
      </div>
    </div>`;
}

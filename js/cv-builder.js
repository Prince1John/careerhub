Shell.init({ page: 'cv', title: 'CV Builder' });

let profile = Store.getProfile();
let doc = Store.getDocument('doc1') || { id: 'doc1', type: 'cv', name: 'Untitled CV', template: 'Classic', accentColor: '#3452E1', font: 'serif', targetRole: '', jobDescription: '', lastEdited: new Date().toISOString(), status: 'In progress', aiReview: 'not-run' };
doc.sections = doc.sections || { summary: true, experience: true, education: true, skills: true, projects: true, certifications: true, languages: true, references: true };
let activeStep = 'personal';
let zoom = 100;

const STEPS = [
  { id: 'personal', label: 'Personal information' },
  { id: 'summary', label: 'Summary' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'languages', label: 'Languages' },
  { id: 'references', label: 'References' },
  { id: 'template', label: 'Template' },
  { id: 'styling', label: 'Styling' },
  { id: 'ai-review', label: 'AI Review' }
];

function stepComplete(id) {
  switch (id) {
    case 'personal': return !!(profile.firstName && profile.email);
    case 'summary': return !!(profile.summary && profile.summary.length > 20);
    case 'experience': return profile.experience.length > 0;
    case 'education': return profile.education.length > 0;
    case 'skills': return profile.skills.length >= 3;
    default: return false;
  }
}

function renderStepper() {
  document.getElementById('cvStepper').innerHTML = STEPS.map(s => `
    <div class="step-item ${s.id === activeStep ? 'active' : ''} ${stepComplete(s.id) ? 'complete' : ''}" data-step="${s.id}">
      <span class="step-num"></span> ${s.label}
    </div>`).join('');
  document.querySelectorAll('.step-item').forEach(el => el.addEventListener('click', () => { activeStep = el.dataset.step; renderStepper(); renderEditor(); }));
}

function renderEditor() {
  const panel = document.getElementById('editorPanel');
  switch (activeStep) {
    case 'personal': panel.innerHTML = personalStep(); bindPersonalStep(); break;
    case 'summary': panel.innerHTML = summaryStep(); bindSummaryStep(); break;
    case 'experience': panel.innerHTML = experienceStep(); bindExperienceStep(); break;
    case 'education': panel.innerHTML = educationStep(); bindEducationStep(); break;
    case 'skills': panel.innerHTML = skillsStep(); bindSkillsStep(); break;
    case 'projects': panel.innerHTML = projectsStep(); bindProjectsStep(); break;
    case 'certifications': panel.innerHTML = simpleStep('certifications', 'Certifications'); bindSimpleStep('certifications'); break;
    case 'languages': panel.innerHTML = languagesStep(); bindLanguagesStep(); break;
    case 'references': panel.innerHTML = simpleStep('references', 'References'); bindSimpleStep('references'); break;
    case 'template': panel.innerHTML = templateStep(); bindTemplateStep(); break;
    case 'styling': panel.innerHTML = stylingStep(); bindStylingStep(); break;
    case 'ai-review': panel.innerHTML = aiReviewStep(); bindAiReviewStep(); break;
  }
  renderPreview();
}

/* ---------- Steps ---------- */
function personalStep() {
  return `
    <h2 class="card-title mb-3">Personal information</h2>
    <div class="row g-3">
      <div class="col-md-6 field-group mb-0"><label class="field-label">First name</label><input class="form-control" id="c-firstName" value="${esc(profile.firstName)}"></div>
      <div class="col-md-6 field-group mb-0"><label class="field-label">Last name</label><input class="form-control" id="c-lastName" value="${esc(profile.lastName)}"></div>
      <div class="col-md-6 field-group mb-0"><label class="field-label">Title</label><input class="form-control" id="c-title" value="${esc(profile.title)}"></div>
      <div class="col-md-6 field-group mb-0"><label class="field-label">Location</label><input class="form-control" id="c-location" value="${esc(profile.location)}"></div>
      <div class="col-md-6 field-group mb-0"><label class="field-label">Email</label><input class="form-control" id="c-email" value="${esc(profile.email)}"></div>
      <div class="col-md-6 field-group mb-0"><label class="field-label">Phone</label><input class="form-control" id="c-phone" value="${esc(profile.phone)}"></div>
    </div>`;
}
function bindPersonalStep() { ['firstName','lastName','title','location','email','phone'].forEach(f => document.getElementById('c-' + f).addEventListener('input', (e) => { profile[f] = e.target.value; renderPreview(); autosave(); })); }

function summaryStep() {
  return `
    <div class="d-flex justify-content-between align-items-center mb-2">
      <h2 class="card-title">Summary</h2>
      <button class="btn btn-ai-outline btn-sm" id="improveSummaryStepBtn"><i class="bi bi-stars"></i> Improve summary</button>
    </div>
    <textarea class="form-control" id="c-summary" rows="5">${esc(profile.summary)}</textarea>`;
}
function bindSummaryStep() {
  document.getElementById('c-summary').addEventListener('input', (e) => { profile.summary = e.target.value; renderPreview(); autosave(); });
  document.getElementById('improveSummaryStepBtn').addEventListener('click', () => runAiReview({
    loadingText: 'Reviewing your profile…',
    call: () => AIService.improveSummary(profile, {}),
    onApply: (r) => { profile.summary = r.suggested; renderEditor(); autosave(); Toast.show('Summary updated'); }
  }));
}

function experienceStep() {
  return `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2 class="card-title">Experience</h2>
      <button class="btn btn-secondary btn-sm" id="addExpStepBtn"><i class="bi bi-plus-lg"></i> Add entry</button>
    </div>
    ${profile.experience.map(exp => `
      <div class="border rounded p-3 mb-2" style="border-color:var(--border) !important;">
        <div class="d-flex justify-content-between mb-2">
          <strong style="font-size:var(--text-sm);">${esc(exp.title)} · ${esc(exp.company)}</strong>
          <button class="btn btn-ghost btn-sm delete-exp-step" data-id="${exp.id}"><i class="bi bi-trash"></i></button>
        </div>
        ${exp.bullets.map((b, i) => `
          <div class="d-flex gap-2 align-items-start mb-2">
            <textarea class="form-control exp-bullet-input" data-exp="${exp.id}" data-idx="${i}" rows="2" style="font-size:13px;">${esc(b)}</textarea>
            <button class="btn btn-ai-outline btn-sm rewrite-bullet-step" data-exp="${exp.id}" data-idx="${i}"><i class="bi bi-stars"></i></button>
          </div>`).join('')}
        <button class="btn btn-ghost btn-sm add-bullet-step" data-exp="${exp.id}"><i class="bi bi-plus"></i> Add bullet</button>
      </div>`).join('') || emptyMini('No experience yet — add one from your Career Profile.')}
    <div class="ai-disclaimer mt-2"><i class="bi bi-info-circle"></i> Edits here update your shared Career Profile.</div>
  `;
}
function bindExperienceStep() {
  document.getElementById('addExpStepBtn').addEventListener('click', () => location.href = 'profile.html');
  document.querySelectorAll('.exp-bullet-input').forEach(t => t.addEventListener('input', (e) => {
    const exp = profile.experience.find(x => x.id === e.target.dataset.exp);
    exp.bullets[parseInt(e.target.dataset.idx, 10)] = e.target.value; renderPreview(); autosave();
  }));
  document.querySelectorAll('.delete-exp-step').forEach(b => b.addEventListener('click', () => {
    if (!confirm('Remove this experience entry from your CV and profile?')) return;
    profile.experience = profile.experience.filter(x => x.id !== b.dataset.id); renderEditor(); autosave();
  }));
  document.querySelectorAll('.add-bullet-step').forEach(b => b.addEventListener('click', () => {
    const exp = profile.experience.find(x => x.id === b.dataset.exp);
    exp.bullets.push('New responsibility or accomplishment.'); renderEditor(); autosave();
  }));
  document.querySelectorAll('.rewrite-bullet-step').forEach(b => b.addEventListener('click', async () => {
    const exp = profile.experience.find(x => x.id === b.dataset.exp);
    const idx = parseInt(b.dataset.idx, 10);
    await runAiReview({
      loadingText: 'Checking your CV structure…',
      call: () => AIService.rewriteExperienceBullet(exp.bullets[idx], profile),
      onApply: (r) => { exp.bullets[idx] = r.suggested; renderEditor(); autosave(); Toast.show('Bullet updated'); }
    });
  }));
}

function educationStep() {
  return `
    <h2 class="card-title mb-3">Education</h2>
    ${profile.education.map(ed => `
      <div class="border rounded p-3 mb-2" style="border-color:var(--border) !important; font-size:var(--text-sm);">
        <strong>${esc(ed.degree)}</strong><br><span class="text-soft">${esc(ed.school)} · ${ed.start}–${ed.end}</span>
      </div>`).join('') || emptyMini('No education yet — add one from your Career Profile.')}
    <a href="profile.html" class="btn btn-secondary btn-sm mt-2"><i class="bi bi-pencil"></i> Manage in Career Profile</a>`;
}
function bindEducationStep() {}

function skillsStep() {
  return `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2 class="card-title">Skills</h2>
      <button class="btn btn-ai-outline btn-sm" id="suggestSkillsStepBtn"><i class="bi bi-stars"></i> Suggest skills</button>
    </div>
    <div class="d-flex flex-wrap gap-2 mb-3">${profile.skills.map(s => `<span class="badge-pill badge-neutral" style="padding:6px 12px;">${esc(s.name)}</span>`).join('')}</div>
    <div id="skillSuggestBox"></div>`;
}
function bindSkillsStep() {
  document.getElementById('suggestSkillsStepBtn').addEventListener('click', async () => {
    const box = document.getElementById('skillSuggestBox');
    box.innerHTML = aiLoadingHtml('Analyzing your experience for supported skills…');
    const result = await AIService.suggestSkills(profile, doc.targetRole || profile.title);
    box.innerHTML = `<div class="ai-review-block"><div class="ai-review-head">Suggested skills</div><div style="padding:14px;">
      <div class="d-flex flex-wrap gap-2 mb-2">${result.suggestions.map(s => `<button class="badge-pill badge-ai add-skill-suggestion" style="border:none;cursor:pointer;" data-name="${esc(s)}">+ ${esc(s)}</button>`).join('')}</div>
      <div class="text-faint" style="font-size:12px;">${result.reason}</div></div></div>`;
    box.querySelectorAll('.add-skill-suggestion').forEach(btn => btn.addEventListener('click', () => {
      if (profile.skills.some(s => s.name === btn.dataset.name)) return;
      profile.skills.push({ name: btn.dataset.name, category: 'Technical' }); renderEditor(); autosave();
    }));
  });
}

function projectsStep() {
  return `<h2 class="card-title mb-3">Projects</h2>
    ${profile.projects.map(p => `<div class="border rounded p-3 mb-2" style="border-color:var(--border) !important; font-size:var(--text-sm);"><strong>${esc(p.name)}</strong><p class="text-soft mb-0">${esc(p.description)}</p></div>`).join('') || emptyMini('No projects yet.')}
    <a href="profile.html" class="btn btn-secondary btn-sm mt-2"><i class="bi bi-pencil"></i> Manage in Career Profile</a>`;
}
function bindProjectsStep() {}

function simpleStep(key, title) {
  const items = profile[key] || [];
  return `<h2 class="card-title mb-3">${title}</h2>
    ${items.length ? `<ul>${items.map(i => `<li style="font-size:var(--text-sm);">${esc(typeof i === 'string' ? i : i.name)}</li>`).join('')}</ul>` : emptyMini(`No ${title.toLowerCase()} yet.`)}
    <a href="profile.html" class="btn btn-secondary btn-sm mt-2"><i class="bi bi-pencil"></i> Manage in Career Profile</a>`;
}
function bindSimpleStep() {}

function languagesStep() {
  return `<h2 class="card-title mb-3">Languages</h2>
    <div class="d-flex flex-wrap gap-2">${(profile.languages || []).map(l => `<span class="badge-pill badge-neutral" style="padding:6px 12px;">${esc(l.name)} — ${esc(l.level)}</span>`).join('') || emptyMini('No languages yet.')}</div>
    <a href="profile.html" class="btn btn-secondary btn-sm mt-2"><i class="bi bi-pencil"></i> Manage in Career Profile</a>`;
}
function bindLanguagesStep() {}

function templateStep() {
  const templates = ['Classic', 'Modern', 'Compact'];
  return `
    <h2 class="card-title mb-3">Template</h2>
    <div class="row g-3">
      ${templates.map(t => `
        <div class="col-4">
          <div class="border rounded p-3 text-center template-option ${doc.template === t ? 'border-primary' : ''}" data-tpl="${t}" style="cursor:pointer; border-color:${doc.template === t ? 'var(--accent)' : 'var(--border)'} !important;">
            <div style="height:70px; background:var(--surface-soft); border-radius:6px; margin-bottom:8px;"></div>
            <span style="font-size:var(--text-sm); font-weight:700;">${t}</span>
          </div>
        </div>`).join('')}
    </div>
    <div class="field-group mt-4 mb-0">
      <label class="field-label">Target role</label>
      <input class="form-control" id="c-targetRole" value="${esc(doc.targetRole)}" placeholder="e.g. Senior Frontend Developer">
    </div>`;
}
function bindTemplateStep() {
  document.querySelectorAll('.template-option').forEach(el => el.addEventListener('click', () => { doc.template = el.dataset.tpl; renderEditor(); autosave(); }));
  document.getElementById('c-targetRole').addEventListener('input', (e) => { doc.targetRole = e.target.value; autosave(); });
}

function stylingStep() {
  const colors = ['#3452E1', '#0F8A5F', '#B4750E', '#101728', '#7C4DFF'];
  return `
    <h2 class="card-title mb-3">Styling</h2>
    <label class="field-label">Accent color</label>
    <div class="d-flex gap-2 mb-4">
      ${colors.map(c => `<button class="color-swatch" data-color="${c}" style="width:32px;height:32px;border-radius:50%;background:${c};border:2px solid ${doc.accentColor === c ? '#101728' : 'transparent'};"></button>`).join('')}
    </div>
    <label class="field-label">Section visibility</label>
    ${Object.keys(doc.sections).map(s => `
      <label class="d-flex align-items-center gap-2 mb-2" style="font-size:var(--text-sm);">
        <input type="checkbox" class="section-toggle" data-section="${s}" ${doc.sections[s] ? 'checked' : ''}> ${cap(s)}
      </label>`).join('')}`;
}
function bindStylingStep() {
  document.querySelectorAll('.color-swatch').forEach(b => b.addEventListener('click', () => { doc.accentColor = b.dataset.color; renderEditor(); autosave(); }));
  document.querySelectorAll('.section-toggle').forEach(cb => cb.addEventListener('change', (e) => { doc.sections[e.target.dataset.section] = e.target.checked; renderPreview(); autosave(); }));
}

function aiReviewStep() {
  return `
    <h2 class="card-title mb-2">AI Review</h2>
    <p class="card-subtitle mb-3">Run a pre-ATS review, or tailor this CV to a specific job description.</p>
    <div class="d-flex flex-wrap gap-2 mb-3">
      <button class="btn btn-ai" id="runPreAtsBtn"><i class="bi bi-stars"></i> Run pre-ATS review</button>
      <button class="btn btn-ai-outline" id="openTailorBtn" data-bs-toggle="modal" data-bs-target="#tailorModal"><i class="bi bi-magic"></i> Tailor to a job description</button>
    </div>
    <div id="preAtsResults"></div>
    <div class="ai-disclaimer mt-3"><i class="bi bi-info-circle"></i> ${AIService.disclaimer}</div>
  `;
}
function bindAiReviewStep() {
  document.getElementById('runPreAtsBtn').addEventListener('click', async () => {
    const box = document.getElementById('preAtsResults');
    box.innerHTML = aiLoadingHtml('Checking your CV structure…');
    const cvText = buildCvText();
    const result = await AIService.analyzeATS(cvText, doc.jobDescription || (profile.title + ' role'));
    doc.aiReview = 'reviewed'; autosave();
    box.innerHTML = `
      <div class="card" style="background:var(--surface-soft);">
        <div class="d-flex align-items-center gap-3 mb-3">
          <div class="metric-value" style="font-size:2rem;">${result.overallScore}</div>
          <div>
            <div class="fw-bold">Pre-ATS score</div>
            <div class="text-faint" style="font-size:12px;">Simulated analysis</div>
          </div>
        </div>
        <ul style="font-size:var(--text-sm); padding-left:18px;">
          ${result.recommendations.map(r => `<li class="mb-1">${esc(r)}</li>`).join('')}
        </ul>
      </div>`;
  });
}

/* ---------- Tailor modal ---------- */
document.getElementById('runTailorBtn').addEventListener('click', async () => {
  const jd = document.getElementById('tailorJdInput').value.trim();
  if (!jd) return Toast.show('Paste a job description first', 'error');
  doc.jobDescription = jd; autosave();
  const results = document.getElementById('tailorResults');
  results.innerHTML = aiLoadingHtml('Analyzing the job description…');
  const cvData = { profile, doc };
  const r = await AIService.tailorCV(cvData, jd);
  results.innerHTML = `
    <div class="row g-3 mb-3">
      <div class="col-md-6">
        <div class="ai-review-col-label suggested mb-1">Matched requirements</div>
        <div class="d-flex flex-wrap gap-2">${r.matchedRequirements.map(k => `<span class="badge-pill badge-success">${esc(k)}</span>`).join('') || '<span class="text-faint">None detected</span>'}</div>
      </div>
      <div class="col-md-6">
        <div class="ai-review-col-label original mb-1">Missing from your profile</div>
        <div class="d-flex flex-wrap gap-2">${r.missingRequirements.map(k => `<span class="badge-pill badge-warning">${esc(k)}</span>`).join('') || '<span class="text-faint">No major gaps</span>'}</div>
      </div>
    </div>
    <div class="ai-review-reason mb-2" style="border:none; padding:0;"><i class="bi bi-info-circle"></i> ${esc(r.unsafeNote)}</div>
    <div class="fw-bold mb-2" style="font-size:var(--text-sm);">Safe-to-use recommendations</div>
    <ul style="font-size:var(--text-sm); padding-left:18px;">${r.safeRecommendations.map(s => `<li class="mb-1">${esc(s)}</li>`).join('')}</ul>
    <button class="btn btn-primary btn-sm mt-2" id="applyTailorBtn">Apply selected changes</button>
  `;
  document.getElementById('applyTailorBtn').addEventListener('click', () => {
    doc.targetRole = doc.targetRole || profile.title;
    Toast.show('Safe recommendations noted — review your Experience section to apply them');
    bootstrap.Modal.getInstance(document.getElementById('tailorModal')).hide();
  });
});

/* ---------- Preview ---------- */
function renderPreview() {
  const p = profile;
  const accent = doc.accentColor;
  document.documentElement.style.setProperty('--cv-accent', accent);
  const page = document.getElementById('cvPage');
  page.style.setProperty('--cv-accent', accent);
  page.innerHTML = `
    <h2>${esc(p.firstName)} ${esc(p.lastName)}</h2>
    <div class="cv-role">${esc(doc.targetRole || p.title)}</div>
    <div class="cv-contact">${esc(p.email)} · ${esc(p.phone)} · ${esc(p.location)} ${p.linkedin ? '· ' + esc(p.linkedin) : ''}</div>
    ${doc.sections.summary ? `<div class="cv-section-title" style="border-color:${accent}">Summary</div><div class="cv-summary">${esc(p.summary)}</div>` : ''}
    ${doc.sections.experience && p.experience.length ? `<div class="cv-section-title" style="border-color:${accent}">Experience</div>${p.experience.map(exp => `
      <div class="cv-entry-title">${esc(exp.title)} — ${esc(exp.company)}</div>
      <div class="cv-entry-sub">${esc(exp.location)} · ${exp.start} – ${exp.current ? 'Present' : exp.end}</div>
      <ul>${exp.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>`).join('')}` : ''}
    ${doc.sections.education && p.education.length ? `<div class="cv-section-title" style="border-color:${accent}">Education</div>${p.education.map(ed => `<div class="cv-entry-title">${esc(ed.degree)}</div><div class="cv-entry-sub">${esc(ed.school)} · ${ed.start}–${ed.end}</div>`).join('')}` : ''}
    ${doc.sections.skills && p.skills.length ? `<div class="cv-section-title" style="border-color:${accent}">Skills</div><div class="cv-summary">${p.skills.map(s => esc(s.name)).join(' · ')}</div>` : ''}
    ${doc.sections.projects && p.projects.length ? `<div class="cv-section-title" style="border-color:${accent}">Projects</div>${p.projects.map(pr => `<div class="cv-entry-title">${esc(pr.name)}</div><div class="cv-summary" style="margin-bottom:8px;">${esc(pr.description)}</div>`).join('')}` : ''}
    ${doc.sections.languages && p.languages.length ? `<div class="cv-section-title" style="border-color:${accent}">Languages</div><div class="cv-summary">${p.languages.map(l => `${esc(l.name)} (${esc(l.level)})`).join(' · ')}</div>` : ''}
  `;
}
function buildCvText() { return document.getElementById('cvPage').innerText; }

/* ---------- Toolbar actions ---------- */
document.getElementById('zoomInBtn').addEventListener('click', () => setZoom(zoom + 10));
document.getElementById('zoomOutBtn').addEventListener('click', () => setZoom(zoom - 10));
function setZoom(z) { zoom = Math.max(60, Math.min(140, z)); document.getElementById('zoomLevel').textContent = zoom + '%'; document.getElementById('cvPageWrap').style.transform = `scale(${zoom / 100})`; document.getElementById('cvPageWrap').style.transformOrigin = 'top center'; }

document.getElementById('togglePreviewBtn').addEventListener('click', () => {
  document.querySelector('.preview-col').classList.toggle('show-mobile');
});
document.getElementById('saveDraftBtn').addEventListener('click', () => { autosave(true); Toast.show('CV saved'); });
document.getElementById('downloadPdfBtn').addEventListener('click', () => Toast.show('This prototype simulates PDF export — connect a backend to enable real downloads.'));
document.getElementById('renameDocBtn').addEventListener('click', () => {
  const name = prompt('Document name:', doc.name); if (!name) return;
  doc.name = name; document.getElementById('docNameDisplay').firstChild.textContent = name + ' ';
  autosave(true); Toast.show('Renamed');
});
document.getElementById('duplicateDocBtn').addEventListener('click', () => {
  const copy = { ...doc, id: 'doc' + Date.now(), name: doc.name + ' (copy)', lastEdited: new Date().toISOString() };
  Store.upsertDocument(copy); Toast.show('CV duplicated');
});

let autosaveTimer;
function autosave(immediate) {
  clearTimeout(autosaveTimer);
  const doIt = () => {
    Store.saveProfile(profile);
    doc.lastEdited = new Date().toISOString();
    Store.upsertDocument(doc);
    document.getElementById('autosaveTime').textContent = 'just now';
  };
  if (immediate) doIt(); else autosaveTimer = setTimeout(doIt, 500);
}

async function runAiReview({ loadingText, call, onApply }) {
  const modalBody = document.getElementById('aiReviewModalBody');
  modalBody.innerHTML = aiLoadingHtml(loadingText);
  const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById('aiReviewModal'));
  modal.show();
  const result = await call();
  modalBody.innerHTML = `
    <div class="ai-review-body" style="padding:0;">
      <div><div class="ai-review-col-label original">Original</div><div class="ai-review-text">${esc(result.original || '(none)')}</div></div>
      <div><div class="ai-review-col-label suggested">Suggested</div><div class="ai-review-text suggested">${esc(result.suggested)}</div></div>
    </div>
    <div class="ai-review-reason"><i class="bi bi-info-circle"></i> ${esc(result.reason)}</div>
    ${(result.warnings || []).map(w => `<div class="ai-review-reason" style="color:var(--warning);"><i class="bi bi-exclamation-triangle"></i> ${esc(w)}</div>`).join('')}
  `;
  const footer = document.querySelector('#aiReviewModal .modal-footer');
  footer.querySelectorAll('.dyn-btn').forEach(b => b.remove());
  const applyBtn = mkBtn('btn-primary', 'Apply'); applyBtn.onclick = () => { onApply(result); modal.hide(); };
  const rejectBtn = mkBtn('btn-ghost', 'Reject'); rejectBtn.onclick = () => modal.hide();
  footer.prepend(applyBtn); footer.prepend(rejectBtn);
}
function mkBtn(cls, label) { const b = document.createElement('button'); b.className = 'btn ' + cls + ' dyn-btn'; b.textContent = label; return b; }

document.getElementById('aiReviewBtn').addEventListener('click', () => { activeStep = 'ai-review'; renderStepper(); renderEditor(); });

function esc(str) { const d = document.createElement('div'); d.textContent = str == null ? '' : str; return d.innerHTML; }
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function emptyMini(text) { return `<div class="empty-state" style="padding:24px 16px;"><p style="margin-bottom:0;">${text}</p></div>`; }
function aiLoadingHtml(text) { return `<div class="ai-loading"><div class="ai-dot-pulse"><span></span><span></span><span></span></div> ${text}</div>`; }

renderStepper();
renderEditor();
setZoom(100);

Shell.init({ page: 'profile', title: 'Career Profile' });

let profile = Store.getProfile();
let activeTab = 'personal';

function persist() { Store.saveProfile(profile); renderHeader(); renderMissing(); }

function renderHeader() {
  document.getElementById('profileAvatar').textContent = initials(profile);
  document.getElementById('profileName').textContent = `${profile.firstName} ${profile.lastName}`;
  document.getElementById('profileTitleLine').textContent = `${profile.title} · ${profile.location}`;
  const pct = Store.profileCompletion();
  document.getElementById('profileProgressFill').style.width = pct + '%';
  document.getElementById('profileProgressPct').textContent = pct;
}

function initials(p) {
  return `${(p.firstName || '?')[0]}${(p.lastName || '?')[0]}`.toUpperCase();
}

function renderMissing() {
  const items = [];
  if (!profile.summary || profile.summary.length < 20) items.push('Add a professional summary');
  if (!profile.experience || !profile.experience.length) items.push('Add at least one work experience entry');
  if (!profile.skills || profile.skills.length < 3) items.push('Add three skills');
  if (!profile.linkedin) items.push('Add a LinkedIn profile');
  if (!profile.education || !profile.education.length) items.push('Add your education');
  const wrap = document.getElementById('missingList');
  if (!items.length) {
    wrap.innerHTML = `<div class="d-flex align-items-center gap-2 text-soft"><i class="bi bi-check-circle-fill" style="color:var(--success)"></i> All key sections complete</div>`;
    return;
  }
  wrap.innerHTML = items.map(i => `<div class="d-flex align-items-start gap-2"><i class="bi bi-dot" style="color:var(--warning)"></i><span>${i}</span></div>`).join('');
}

/* ---------------- Tabs ---------------- */
document.getElementById('profileTabs').addEventListener('click', (e) => {
  const btn = e.target.closest('.pill-tab');
  if (!btn) return;
  document.querySelectorAll('.pill-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  activeTab = btn.dataset.tab;
  renderTab();
});

function renderTab() {
  const el = document.getElementById('tabContent');
  switch (activeTab) {
    case 'personal': el.innerHTML = personalTabHtml(); bindPersonalTab(); break;
    case 'summary': el.innerHTML = summaryTabHtml(); bindSummaryTab(); break;
    case 'experience': el.innerHTML = experienceTabHtml(); bindExperienceTab(); break;
    case 'education': el.innerHTML = educationTabHtml(); bindEducationTab(); break;
    case 'skills': el.innerHTML = skillsTabHtml(); bindSkillsTab(); break;
    case 'projects': el.innerHTML = projectsTabHtml(); bindProjectsTab(); break;
    case 'certifications': el.innerHTML = simpleListTabHtml('certifications', 'Certifications', 'certification'); bindSimpleList('certifications'); break;
    case 'languages': el.innerHTML = languagesTabHtml(); bindLanguagesTab(); break;
    case 'links': el.innerHTML = linksTabHtml(); bindLinksTab(); break;
    case 'references': el.innerHTML = simpleListTabHtml('references', 'References', 'reference'); bindSimpleList('references'); break;
  }
}

/* ---------------- Personal ---------------- */
function personalTabHtml() {
  return `
    <div class="card">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h2 class="card-title">Personal information</h2>
      </div>
      <div class="row g-3">
        <div class="col-md-6 field-group mb-0"><label class="field-label">First name</label><input class="form-control" id="pf-firstName" value="${esc(profile.firstName)}"></div>
        <div class="col-md-6 field-group mb-0"><label class="field-label">Last name</label><input class="form-control" id="pf-lastName" value="${esc(profile.lastName)}"></div>
        <div class="col-md-6 field-group mb-0"><label class="field-label">Professional title</label><input class="form-control" id="pf-title" value="${esc(profile.title)}"></div>
        <div class="col-md-6 field-group mb-0"><label class="field-label">Location</label><input class="form-control" id="pf-location" value="${esc(profile.location)}"></div>
        <div class="col-md-6 field-group mb-0"><label class="field-label">Email</label><input class="form-control" id="pf-email" value="${esc(profile.email)}"></div>
        <div class="col-md-6 field-group mb-0"><label class="field-label">Phone</label><input class="form-control" id="pf-phone" value="${esc(profile.phone)}"></div>
        <div class="col-md-6 field-group mb-0"><label class="field-label">LinkedIn</label><input class="form-control" id="pf-linkedin" value="${esc(profile.linkedin)}"></div>
        <div class="col-md-6 field-group mb-0"><label class="field-label">Website <span class="optional">(optional)</span></label><input class="form-control" id="pf-website" value="${esc(profile.website)}"></div>
      </div>
      <div class="d-flex justify-content-end gap-2 mt-4">
        <button class="btn btn-ghost" id="personalCancelBtn">Cancel changes</button>
        <button class="btn btn-primary" id="personalSaveBtn">Save changes</button>
      </div>
    </div>`;
}
function bindPersonalTab() {
  document.getElementById('personalSaveBtn').addEventListener('click', () => {
    profile.firstName = val('pf-firstName'); profile.lastName = val('pf-lastName');
    profile.title = val('pf-title'); profile.location = val('pf-location');
    profile.email = val('pf-email'); profile.phone = val('pf-phone');
    profile.linkedin = val('pf-linkedin'); profile.website = val('pf-website');
    persist(); Toast.show('Personal information saved');
  });
  document.getElementById('personalCancelBtn').addEventListener('click', renderTab);
}

/* ---------------- Summary ---------------- */
function summaryTabHtml() {
  return `
    <div class="card">
      <div class="d-flex justify-content-between align-items-center mb-2">
        <h2 class="card-title">Professional summary</h2>
        <div class="dropdown">
          <button class="btn btn-ai-outline btn-sm dropdown-toggle" data-bs-toggle="dropdown"><i class="bi bi-stars"></i> AI actions</button>
          <ul class="dropdown-menu dropdown-menu-end">
            <li><a class="dropdown-item ai-summary-action" href="#" data-mode="default">Improve summary</a></li>
            <li><a class="dropdown-item ai-summary-action" href="#" data-mode="concise">Make it more concise</a></li>
            <li><a class="dropdown-item ai-summary-action" href="#" data-mode="achievement">Make it more achievement-focused</a></li>
            <li><a class="dropdown-item ai-summary-action" href="#" data-mode="tailor">Tailor it to a target role…</a></li>
          </ul>
        </div>
      </div>
      <textarea class="form-control" id="pf-summary" rows="6">${esc(profile.summary)}</textarea>
      <div class="field-hint">Aim for 2–4 sentences covering your role, top skills, and what you're looking for next.</div>
      <div class="d-flex justify-content-end gap-2 mt-3">
        <button class="btn btn-ghost" id="summaryCancelBtn">Cancel changes</button>
        <button class="btn btn-primary" id="summarySaveBtn">Save changes</button>
      </div>
    </div>`;
}
function bindSummaryTab() {
  document.getElementById('summarySaveBtn').addEventListener('click', () => {
    profile.summary = val('pf-summary'); persist(); Toast.show('Summary saved');
  });
  document.getElementById('summaryCancelBtn').addEventListener('click', renderTab);
  document.querySelectorAll('.ai-summary-action').forEach(a => a.addEventListener('click', async (e) => {
    e.preventDefault();
    const mode = e.target.dataset.mode;
    let targetRole = '';
    if (mode === 'tailor') {
      targetRole = prompt('What role are you tailoring your summary for?', profile.title) || '';
      if (!targetRole) return;
    }
    await runAiReview({
      loadingText: 'Reviewing your profile…',
      call: () => AIService.improveSummary(profile, { mode, targetRole }),
      onApply: (result) => {
        document.getElementById('pf-summary').value = result.suggested;
        profile.summary = result.suggested;
        persist();
        Toast.show('AI suggestion applied to summary');
      }
    });
  }));
}

/* ---------------- Experience ---------------- */
function experienceTabHtml() {
  const items = profile.experience || [];
  return `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2 class="card-title">Work experience</h2>
      <button class="btn btn-secondary btn-sm" id="addExperienceBtn"><i class="bi bi-plus-lg"></i> Add experience</button>
    </div>
    ${items.length ? items.map(exp => experienceCardHtml(exp)).join('') : emptyMini('No work experience added yet.')}
  `;
}
function experienceCardHtml(exp) {
  return `
  <div class="card mb-3">
    <div class="d-flex justify-content-between align-items-start mb-2">
      <div>
        <div class="fw-bold">${esc(exp.title)} · ${esc(exp.company)}</div>
        <div class="text-faint" style="font-size:12px;">${esc(exp.location)} · ${exp.start} – ${exp.current ? 'Present' : exp.end}</div>
      </div>
      <div class="d-flex gap-2">
        <button class="btn btn-ghost btn-sm edit-exp-btn" data-id="${exp.id}"><i class="bi bi-pencil"></i></button>
        <button class="btn btn-ghost btn-sm delete-exp-btn" data-id="${exp.id}"><i class="bi bi-trash"></i></button>
      </div>
    </div>
    <ul style="padding-left:18px; margin-bottom:8px;">
      ${exp.bullets.map((b, i) => `
        <li style="font-size:var(--text-sm); margin-bottom:6px; display:flex; justify-content:space-between; gap:10px; align-items:flex-start; list-style:disc;">
          <span class="flex-grow-1">${esc(b)}</span>
          <button class="btn btn-ai-outline btn-sm rewrite-bullet-btn" data-exp="${exp.id}" data-idx="${i}" title="Rewrite with AI"><i class="bi bi-stars"></i></button>
        </li>`).join('')}
    </ul>
    <button class="btn btn-ghost btn-sm add-bullet-btn" data-exp="${exp.id}"><i class="bi bi-plus"></i> Add bullet point</button>
  </div>`;
}
function bindExperienceTab() {
  document.getElementById('addExperienceBtn').addEventListener('click', () => openExperienceModal());
  document.querySelectorAll('.edit-exp-btn').forEach(b => b.addEventListener('click', () => openExperienceModal(profile.experience.find(x => x.id === b.dataset.id))));
  document.querySelectorAll('.delete-exp-btn').forEach(b => b.addEventListener('click', () => {
    if (!confirm('Delete this experience entry?')) return;
    profile.experience = profile.experience.filter(x => x.id !== b.dataset.id);
    persist(); renderTab(); Toast.show('Experience removed');
  }));
  document.querySelectorAll('.add-bullet-btn').forEach(b => b.addEventListener('click', () => {
    const exp = profile.experience.find(x => x.id === b.dataset.exp);
    const text = prompt('New bullet point:');
    if (!text) return;
    exp.bullets.push(text); persist(); renderTab();
  }));
  document.querySelectorAll('.rewrite-bullet-btn').forEach(b => b.addEventListener('click', async () => {
    const exp = profile.experience.find(x => x.id === b.dataset.exp);
    const idx = parseInt(b.dataset.idx, 10);
    const bullet = exp.bullets[idx];
    await runAiReview({
      loadingText: 'Checking your CV structure…',
      call: () => AIService.rewriteExperienceBullet(bullet, profile),
      onApply: (result) => { exp.bullets[idx] = result.suggested; persist(); renderTab(); Toast.show('Bullet point updated'); }
    });
  }));
}
function openExperienceModal(exp) {
  const isNew = !exp;
  const draft = exp ? { ...exp } : { id: 'exp' + Date.now(), title: '', company: '', location: '', start: '', end: '', current: false, bullets: [] };
  document.getElementById('entryModalTitle').textContent = isNew ? 'Add work experience' : 'Edit work experience';
  document.getElementById('entryModalBody').innerHTML = `
    <div class="row g-3">
      <div class="col-md-6 field-group mb-0"><label class="field-label">Job title</label><input class="form-control" id="em-title" value="${esc(draft.title)}"></div>
      <div class="col-md-6 field-group mb-0"><label class="field-label">Company</label><input class="form-control" id="em-company" value="${esc(draft.company)}"></div>
      <div class="col-md-6 field-group mb-0"><label class="field-label">Location</label><input class="form-control" id="em-location" value="${esc(draft.location)}"></div>
      <div class="col-md-3 field-group mb-0"><label class="field-label">Start</label><input class="form-control" id="em-start" placeholder="2022-03" value="${esc(draft.start)}"></div>
      <div class="col-md-3 field-group mb-0"><label class="field-label">End</label><input class="form-control" id="em-end" placeholder="Present" value="${esc(draft.end)}" ${draft.current ? 'disabled' : ''}></div>
      <div class="col-12"><label class="d-flex align-items-center gap-2" style="font-size:var(--text-sm);"><input type="checkbox" id="em-current" ${draft.current ? 'checked' : ''}> I currently work here</label></div>
    </div>`;
  const modalEl = document.getElementById('entryModal');
  const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
  document.getElementById('em-current').addEventListener('change', (e) => document.getElementById('em-end').disabled = e.target.checked);
  document.getElementById('entryModalSaveBtn').onclick = () => {
    draft.title = val('em-title'); draft.company = val('em-company'); draft.location = val('em-location');
    draft.start = val('em-start'); draft.current = document.getElementById('em-current').checked;
    draft.end = draft.current ? '' : val('em-end');
    if (!draft.bullets.length) draft.bullets = ['Describe a key responsibility or accomplishment in this role.'];
    if (isNew) profile.experience.push(draft); else Object.assign(exp, draft);
    persist(); renderTab(); modal.hide(); Toast.show('Experience saved');
  };
  modal.show();
}

/* ---------------- Education ---------------- */
function educationTabHtml() {
  const items = profile.education || [];
  return `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2 class="card-title">Education</h2>
      <button class="btn btn-secondary btn-sm" id="addEducationBtn"><i class="bi bi-plus-lg"></i> Add education</button>
    </div>
    ${items.length ? items.map(ed => `
      <div class="card mb-3">
        <div class="d-flex justify-content-between align-items-start">
          <div>
            <div class="fw-bold">${esc(ed.degree)}</div>
            <div class="text-soft" style="font-size:var(--text-sm);">${esc(ed.school)}</div>
            <div class="text-faint" style="font-size:12px;">${ed.start} – ${ed.end}</div>
          </div>
          <div class="d-flex gap-2">
            <button class="btn btn-ghost btn-sm edit-edu-btn" data-id="${ed.id}"><i class="bi bi-pencil"></i></button>
            <button class="btn btn-ghost btn-sm delete-edu-btn" data-id="${ed.id}"><i class="bi bi-trash"></i></button>
          </div>
        </div>
      </div>`).join('') : emptyMini('No education added yet.')}
  `;
}
function bindEducationTab() {
  document.getElementById('addEducationBtn').addEventListener('click', () => openEducationModal());
  document.querySelectorAll('.edit-edu-btn').forEach(b => b.addEventListener('click', () => openEducationModal(profile.education.find(x => x.id === b.dataset.id))));
  document.querySelectorAll('.delete-edu-btn').forEach(b => b.addEventListener('click', () => {
    if (!confirm('Delete this education entry?')) return;
    profile.education = profile.education.filter(x => x.id !== b.dataset.id);
    persist(); renderTab(); Toast.show('Education removed');
  }));
}
function openEducationModal(ed) {
  const isNew = !ed;
  const draft = ed ? { ...ed } : { id: 'edu' + Date.now(), school: '', degree: '', start: '', end: '', details: '' };
  document.getElementById('entryModalTitle').textContent = isNew ? 'Add education' : 'Edit education';
  document.getElementById('entryModalBody').innerHTML = `
    <div class="row g-3">
      <div class="col-12 field-group mb-0"><label class="field-label">School</label><input class="form-control" id="em-school" value="${esc(draft.school)}"></div>
      <div class="col-12 field-group mb-0"><label class="field-label">Degree</label><input class="form-control" id="em-degree" value="${esc(draft.degree)}"></div>
      <div class="col-md-6 field-group mb-0"><label class="field-label">Start year</label><input class="form-control" id="em-start" value="${esc(draft.start)}"></div>
      <div class="col-md-6 field-group mb-0"><label class="field-label">End year</label><input class="form-control" id="em-end" value="${esc(draft.end)}"></div>
    </div>`;
  const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById('entryModal'));
  document.getElementById('entryModalSaveBtn').onclick = () => {
    draft.school = val('em-school'); draft.degree = val('em-degree'); draft.start = val('em-start'); draft.end = val('em-end');
    if (isNew) profile.education.push(draft); else Object.assign(ed, draft);
    persist(); renderTab(); modal.hide(); Toast.show('Education saved');
  };
  modal.show();
}

/* ---------------- Skills ---------------- */
function skillsTabHtml() {
  const skills = profile.skills || [];
  const grouped = {};
  skills.forEach(s => { (grouped[s.category] = grouped[s.category] || []).push(s); });
  return `
    <div class="card">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h2 class="card-title">Skills</h2>
        <div class="d-flex gap-2">
          <button class="btn btn-ai-outline btn-sm" id="suggestSkillsBtn"><i class="bi bi-stars"></i> Suggest skills</button>
          <button class="btn btn-secondary btn-sm" id="addSkillBtn"><i class="bi bi-plus-lg"></i> Add skill</button>
        </div>
      </div>
      ${Object.keys(grouped).length ? Object.entries(grouped).map(([cat, items]) => `
        <div class="mb-3">
          <div class="text-faint" style="font-size:12px; font-weight:700; margin-bottom:8px;">${cat.toUpperCase()}</div>
          <div class="d-flex flex-wrap gap-2">
            ${items.map(s => `<span class="badge-pill badge-neutral" style="padding:6px 12px;">${esc(s.name)} <button class="btn-close btn-close-sm ms-1 remove-skill-btn" data-name="${esc(s.name)}" style="font-size:8px; vertical-align:middle;"></button></span>`).join('')}
          </div>
        </div>`).join('') : emptyMini('No skills added yet.')}
      <div id="aiSkillSuggestions" class="mt-3"></div>
    </div>`;
}
function bindSkillsTab() {
  document.getElementById('addSkillBtn').addEventListener('click', () => {
    const name = prompt('Skill name:'); if (!name) return;
    const category = prompt('Category (e.g. Technical, Soft skill):', 'Technical') || 'Technical';
    profile.skills.push({ name, category }); persist(); renderTab(); Toast.show('Skill added');
  });
  document.querySelectorAll('.remove-skill-btn').forEach(b => b.addEventListener('click', () => {
    profile.skills = profile.skills.filter(s => s.name !== b.dataset.name);
    persist(); renderTab();
  }));
  document.getElementById('suggestSkillsBtn').addEventListener('click', async () => {
    const box = document.getElementById('aiSkillSuggestions');
    box.innerHTML = aiLoadingHtml('Analyzing your experience for supported skills…');
    const result = await AIService.suggestSkills(profile, profile.title);
    box.innerHTML = `
      <div class="ai-review-block">
        <div class="ai-review-head"><span><i class="bi bi-stars" style="color:var(--ai)"></i> Suggested skills</span></div>
        <div style="padding:14px;">
          <div class="d-flex flex-wrap gap-2 mb-2">
            ${result.suggestions.map(s => `<button class="badge-pill badge-ai apply-suggested-skill" style="cursor:pointer; border:none;" data-name="${esc(s)}">+ ${esc(s)}</button>`).join('')}
          </div>
          <div class="text-faint" style="font-size:12px;">${result.reason}</div>
          ${result.warnings.map(w => `<div class="field-hint" style="color:var(--warning);">${w}</div>`).join('')}
        </div>
      </div>`;
    box.querySelectorAll('.apply-suggested-skill').forEach(btn => btn.addEventListener('click', () => {
      const name = btn.dataset.name;
      if (profile.skills.some(s => s.name === name)) return Toast.show('Already added');
      profile.skills.push({ name, category: 'Technical' });
      persist(); renderTab(); Toast.show(`${name} added to skills`);
    }));
  });
}

/* ---------------- Projects ---------------- */
function projectsTabHtml() {
  const items = profile.projects || [];
  return `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2 class="card-title">Projects</h2>
      <button class="btn btn-secondary btn-sm" id="addProjectBtn"><i class="bi bi-plus-lg"></i> Add project</button>
    </div>
    ${items.length ? items.map(p => `
      <div class="card mb-3">
        <div class="d-flex justify-content-between align-items-start mb-2">
          <div class="fw-bold">${esc(p.name)}</div>
          <div class="d-flex gap-2">
            <button class="btn btn-ai-outline btn-sm improve-project-btn" data-id="${p.id}"><i class="bi bi-stars"></i></button>
            <button class="btn btn-ghost btn-sm delete-project-btn" data-id="${p.id}"><i class="bi bi-trash"></i></button>
          </div>
        </div>
        <p class="text-soft" style="font-size:var(--text-sm);">${esc(p.description)}</p>
      </div>`).join('') : emptyMini('No projects added yet.')}
  `;
}
function bindProjectsTab() {
  document.getElementById('addProjectBtn').addEventListener('click', () => {
    const name = prompt('Project name:'); if (!name) return;
    const description = prompt('Short description:') || '';
    profile.projects.push({ id: 'proj' + Date.now(), name, description, link: '' });
    persist(); renderTab(); Toast.show('Project added');
  });
  document.querySelectorAll('.delete-project-btn').forEach(b => b.addEventListener('click', () => {
    profile.projects = profile.projects.filter(p => p.id !== b.dataset.id);
    persist(); renderTab();
  }));
  document.querySelectorAll('.improve-project-btn').forEach(b => b.addEventListener('click', async () => {
    const p = profile.projects.find(x => x.id === b.dataset.id);
    await runAiReview({
      loadingText: 'Preparing suggestions…',
      call: () => AIService.rewriteExperienceBullet(p.description, profile),
      onApply: (result) => { p.description = result.suggested; persist(); renderTab(); Toast.show('Project description updated'); }
    });
  }));
}

/* ---------------- Languages ---------------- */
function languagesTabHtml() {
  const items = profile.languages || [];
  return `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2 class="card-title">Languages</h2>
      <button class="btn btn-secondary btn-sm" id="addLanguageBtn"><i class="bi bi-plus-lg"></i> Add language</button>
    </div>
    ${items.length ? `<div class="d-flex flex-wrap gap-2">${items.map(l => `<span class="badge-pill badge-neutral" style="padding:6px 12px;">${esc(l.name)} — ${esc(l.level)}</span>`).join('')}</div>` : emptyMini('No languages added yet.')}
  `;
}
function bindLanguagesTab() {
  document.getElementById('addLanguageBtn').addEventListener('click', () => {
    const name = prompt('Language:'); if (!name) return;
    const level = prompt('Proficiency (e.g. Fluent, Native, Conversational):', 'Fluent') || 'Fluent';
    profile.languages.push({ name, level }); persist(); renderTab();
  });
}

/* ---------------- Links ---------------- */
function linksTabHtml() {
  const items = profile.links || [];
  return `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2 class="card-title">Links</h2>
      <button class="btn btn-secondary btn-sm" id="addLinkBtn"><i class="bi bi-plus-lg"></i> Add link</button>
    </div>
    ${items.length ? items.map((l, i) => `
      <div class="d-flex align-items-center justify-content-between border-bottom py-2" style="border-color:var(--border) !important;">
        <div><strong>${esc(l.label)}</strong> <span class="text-faint">— ${esc(l.url)}</span></div>
        <button class="btn btn-ghost btn-sm remove-link-btn" data-idx="${i}"><i class="bi bi-trash"></i></button>
      </div>`).join('') : emptyMini('No links added yet.')}
  `;
}
function bindLinksTab() {
  document.getElementById('addLinkBtn').addEventListener('click', () => {
    const label = prompt('Link label (e.g. GitHub):'); if (!label) return;
    const url = prompt('URL:') || '';
    profile.links.push({ label, url }); persist(); renderTab();
  });
  document.querySelectorAll('.remove-link-btn').forEach(b => b.addEventListener('click', () => {
    profile.links.splice(parseInt(b.dataset.idx, 10), 1); persist(); renderTab();
  }));
}

/* ---------------- Simple list (certifications / references) ---------------- */
function simpleListTabHtml(key, title, noun) {
  const items = profile[key] || [];
  return `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2 class="card-title">${title}</h2>
      <button class="btn btn-secondary btn-sm" id="addSimpleBtn"><i class="bi bi-plus-lg"></i> Add ${noun}</button>
    </div>
    ${items.length ? items.map((it, i) => `
      <div class="d-flex align-items-center justify-content-between border-bottom py-2" style="border-color:var(--border) !important;">
        <span>${esc(typeof it === 'string' ? it : it.name || JSON.stringify(it))}</span>
        <button class="btn btn-ghost btn-sm remove-simple-btn" data-idx="${i}"><i class="bi bi-trash"></i></button>
      </div>`).join('') : emptyMini(`No ${noun}s added yet.`)}
  `;
}
function bindSimpleList(key) {
  document.getElementById('addSimpleBtn').addEventListener('click', () => {
    const text = prompt('Enter details:'); if (!text) return;
    profile[key].push(text); persist(); renderTab();
  });
  document.querySelectorAll('.remove-simple-btn').forEach(b => b.addEventListener('click', () => {
    profile[key].splice(parseInt(b.dataset.idx, 10), 1); persist(); renderTab();
  }));
}

/* ---------------- AI review flow ---------------- */
async function runAiReview({ loadingText, call, onApply }) {
  const modalBody = document.getElementById('aiReviewModalBody');
  modalBody.innerHTML = aiLoadingHtml(loadingText);
  const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById('aiReviewModal'));
  modal.show();
  const result = await call();
  modalBody.innerHTML = `
    <div class="ai-review-block" style="border:none;">
      <div class="ai-review-body" style="padding:0;">
        <div>
          <div class="ai-review-col-label original">Original</div>
          <div class="ai-review-text">${esc(result.original || '(none)')}</div>
        </div>
        <div>
          <div class="ai-review-col-label suggested">Suggested</div>
          <div class="ai-review-text suggested">${esc(result.suggested)}</div>
        </div>
      </div>
      <div class="ai-review-reason"><i class="bi bi-info-circle"></i> ${esc(result.reason)}</div>
      ${(result.warnings || []).map(w => `<div class="ai-review-reason" style="color:var(--warning);"><i class="bi bi-exclamation-triangle"></i> ${esc(w)}</div>`).join('')}
    </div>
    <div class="text-faint" style="font-size:11px;">${AIService.simulatedNote}</div>
  `;
  document.getElementById('aiModalDisclaimer').textContent = AIService.disclaimer;
  document.querySelector('#aiReviewModal .modal-footer').insertAdjacentHTML('afterbegin', `
    <button class="btn btn-ghost" id="aiRejectBtn">Reject</button>
    <button class="btn btn-secondary" id="aiEditManualBtn">Edit manually</button>
    <button class="btn btn-primary" id="aiApplyBtn">Apply</button>
  `);
  document.getElementById('aiApplyBtn').onclick = () => { onApply(result); modal.hide(); resetModalFooter(); };
  document.getElementById('aiRejectBtn').onclick = () => { modal.hide(); resetModalFooter(); Toast.show('Suggestion rejected'); };
  document.getElementById('aiEditManualBtn').onclick = () => { modal.hide(); resetModalFooter(); };
}
function resetModalFooter() {
  const footer = document.querySelector('#aiReviewModal .modal-footer');
  footer.querySelectorAll('#aiApplyBtn,#aiRejectBtn,#aiEditManualBtn').forEach(b => b.remove());
}

document.getElementById('improveProfileAiBtn').addEventListener('click', () => Shell.openAiPanel());
document.getElementById('editHeaderBtn').addEventListener('click', () => { document.querySelector('[data-tab="personal"]').click(); window.scrollTo({ top: 300, behavior: 'smooth' }); });
const mobileEditBtn = document.getElementById('mobileEditBtn');
if (mobileEditBtn) mobileEditBtn.addEventListener('click', () => document.querySelector('[data-tab="personal"]').click());

/* ---------------- utils ---------------- */
function val(id) { return document.getElementById(id).value.trim(); }
function esc(str) { const d = document.createElement('div'); d.textContent = str == null ? '' : str; return d.innerHTML; }
function emptyMini(text) { return `<div class="empty-state" style="padding:32px 16px;"><div class="empty-state-icon"><i class="bi bi-inbox"></i></div><p style="margin-bottom:0;">${text}</p></div>`; }
function aiLoadingHtml(text) { return `<div class="ai-loading"><div class="ai-dot-pulse"><span></span><span></span><span></span></div> ${text}</div>`; }

renderHeader();
renderMissing();
renderTab();

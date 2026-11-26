Shell.init({ page: 'resume', title: 'Resume Builder' });

let profile = Store.getProfile();
let resumeState = {
  name: 'Resume — Frontend Developer',
  targetRole: 'Frontend Developer',
  summary: 'Frontend developer skilled in React and JavaScript, focused on building fast, accessible interfaces.',
  selectedExp: profile.experience.map(e => e.id),
  selectedSkills: profile.skills.slice(0, 6).map(s => s.name),
  selectedProjects: profile.projects.map(p => p.id)
};

function renderExpSelect() {
  document.getElementById('expSelectList').innerHTML = profile.experience.map(exp => `
    <label class="d-flex align-items-start gap-2 mb-2" style="font-size:var(--text-sm);">
      <input type="checkbox" class="exp-check" data-id="${exp.id}" ${resumeState.selectedExp.includes(exp.id) ? 'checked' : ''}>
      <span><strong>${esc(exp.title)}</strong> — ${esc(exp.company)}</span>
    </label>`).join('');
  document.querySelectorAll('.exp-check').forEach(cb => cb.addEventListener('change', (e) => {
    const id = e.target.dataset.id;
    resumeState.selectedExp = e.target.checked ? [...resumeState.selectedExp, id] : resumeState.selectedExp.filter(x => x !== id);
    renderPreview();
  }));
}
function renderSkillSelect() {
  document.getElementById('skillSelectList').innerHTML = profile.skills.map(s => `
    <button class="badge-pill ${resumeState.selectedSkills.includes(s.name) ? 'badge-info' : 'badge-neutral'} skill-toggle" data-name="${esc(s.name)}" style="cursor:pointer; border:none;">${esc(s.name)}</button>`).join('');
  document.querySelectorAll('.skill-toggle').forEach(b => b.addEventListener('click', () => {
    const n = b.dataset.name;
    resumeState.selectedSkills = resumeState.selectedSkills.includes(n) ? resumeState.selectedSkills.filter(x => x !== n) : [...resumeState.selectedSkills, n];
    renderSkillSelect(); renderPreview();
  }));
}
function renderProjectSelect() {
  document.getElementById('projectSelectList').innerHTML = profile.projects.length ? profile.projects.map(p => `
    <label class="d-flex align-items-start gap-2 mb-2" style="font-size:var(--text-sm);">
      <input type="checkbox" class="proj-check" data-id="${p.id}" ${resumeState.selectedProjects.includes(p.id) ? 'checked' : ''}>
      <span><strong>${esc(p.name)}</strong></span>
    </label>`).join('') : '<span class="text-faint" style="font-size:var(--text-sm);">No projects in your profile yet.</span>';
  document.querySelectorAll('.proj-check').forEach(cb => cb.addEventListener('change', (e) => {
    const id = e.target.dataset.id;
    resumeState.selectedProjects = e.target.checked ? [...resumeState.selectedProjects, id] : resumeState.selectedProjects.filter(x => x !== id);
    renderPreview();
  }));
}

function renderPreview() {
  const exps = profile.experience.filter(e => resumeState.selectedExp.includes(e.id));
  const projs = profile.projects.filter(p => resumeState.selectedProjects.includes(p.id));
  document.getElementById('resumePage').innerHTML = `
    <h2>${esc(profile.firstName)} ${esc(profile.lastName)}</h2>
    <div class="r-role">${esc(resumeState.targetRole)} · ${esc(profile.email)} · ${esc(profile.phone)}</div>
    <div class="r-section">Summary</div>
    <div style="font-size:11.5px; line-height:1.5;">${esc(resumeState.summary)}</div>
    ${exps.length ? `<div class="r-section">Experience</div>${exps.map(e => `
      <div class="r-entry-title">${esc(e.title)} — ${esc(e.company)}</div>
      <ul>${e.bullets.slice(0, 3).map(b => `<li>${esc(b)}</li>`).join('')}</ul>`).join('')}` : ''}
    ${resumeState.selectedSkills.length ? `<div class="r-section">Skills</div><div style="font-size:11.5px;">${resumeState.selectedSkills.map(esc).join(' · ')}</div>` : ''}
    ${projs.length ? `<div class="r-section">Projects</div>${projs.map(p => `<div class="r-entry-title">${esc(p.name)}</div><div style="font-size:11.5px; margin-bottom:6px;">${esc(p.description)}</div>`).join('')}` : ''}
  `;
}

document.getElementById('r-name').addEventListener('input', (e) => resumeState.name = e.target.value);
document.getElementById('r-role').addEventListener('input', (e) => { resumeState.targetRole = e.target.value; renderPreview(); });
document.getElementById('r-summary').addEventListener('input', (e) => { resumeState.summary = e.target.value; renderPreview(); });

document.getElementById('genSummaryBtn').addEventListener('click', async () => {
  const btn = document.getElementById('genSummaryBtn');
  btn.disabled = true; btn.innerHTML = '<div class="ai-dot-pulse d-inline-flex"><span></span><span></span><span></span></div>';
  const r = await AIService.generateResumeSummary(profile, resumeState.targetRole);
  resumeState.summary = r.suggested;
  document.getElementById('r-summary').value = r.suggested;
  renderPreview();
  btn.disabled = false; btn.innerHTML = '<i class="bi bi-stars"></i> Generate from profile';
  Toast.show('Summary generated from your profile');
});

document.getElementById('recommendExpBtn').addEventListener('click', async () => {
  await runAiReview({
    loadingText: 'Reviewing your profile…',
    call: async () => {
      await fakeDelay(700);
      return {
        original: 'All experience currently included.',
        suggested: `Prioritize: ${profile.experience[0] ? profile.experience[0].title + ' at ' + profile.experience[0].company : 'your most recent role'}, since it's most relevant to ${resumeState.targetRole || 'your target role'}.`,
        reason: 'Recommended based on recency and relevance to your target role — not a fixed rule.',
        warnings: []
      };
    },
    onApply: () => Toast.show('Noted — adjust your selections above as needed')
  });
});

document.getElementById('tailorResumeBtn').addEventListener('click', () => bootstrap.Modal.getOrCreateInstance(document.getElementById('jdModal')).show());
document.getElementById('jdModalGoBtn').addEventListener('click', async () => {
  const jd = document.getElementById('jdModalInput').value.trim();
  if (!jd) return;
  bootstrap.Modal.getInstance(document.getElementById('jdModal')).hide();
  const box = document.getElementById('resumeAiResults');
  box.innerHTML = aiLoadingHtml('Analyzing the job description…');
  const r = await AIService.tailorCV({ profile, resumeState }, jd);
  box.innerHTML = `
    <div class="ai-review-block"><div class="ai-review-head">Tailoring results</div><div style="padding:14px;">
      <div class="mb-2"><strong style="font-size:var(--text-sm);">Matched:</strong> ${r.matchedRequirements.map(esc).join(', ') || 'none detected'}</div>
      <div class="mb-2"><strong style="font-size:var(--text-sm);">Missing:</strong> ${r.missingRequirements.map(esc).join(', ') || 'none'}</div>
      <div class="text-faint" style="font-size:12px;">${esc(r.unsafeNote)}</div>
    </div></div>`;
});

document.getElementById('reviewConsistencyBtn').addEventListener('click', async () => {
  const box = document.getElementById('resumeAiResults');
  box.innerHTML = aiLoadingHtml('Preparing suggestions…');
  await fakeDelay(900);
  box.innerHTML = `<div class="ai-callout"><div class="ai-icon"><i class="bi bi-stars"></i></div><div class="ai-callout-body">Your resume reads consistently — tense and formatting look aligned across entries. Consider trimming to your top 3 bullets per role for a one-page resume.</div></div>`;
});

document.getElementById('saveResumeBtn').addEventListener('click', () => {
  Store.upsertDocument({ id: 'doc2', type: 'resume', name: resumeState.name, template: 'Modern', lastEdited: new Date().toISOString(), status: 'Draft', aiReview: 'not-run', targetRole: resumeState.targetRole });
  Toast.show('Resume saved');
});
document.getElementById('downloadResumeBtn').addEventListener('click', () => Toast.show('This prototype simulates PDF export — connect a backend to enable real downloads.'));

async function runAiReview({ loadingText, call, onApply }) {
  const modalBody = document.getElementById('aiReviewModalBody');
  modalBody.innerHTML = aiLoadingHtml(loadingText);
  const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById('aiReviewModal'));
  modal.show();
  const result = await call();
  modalBody.innerHTML = `
    <div class="ai-review-text suggested mb-2">${esc(result.suggested)}</div>
    <div class="ai-review-reason"><i class="bi bi-info-circle"></i> ${esc(result.reason)}</div>`;
  const footer = document.querySelector('#aiReviewModal .modal-footer');
  footer.querySelectorAll('.dyn-btn').forEach(b => b.remove());
  const applyBtn = document.createElement('button'); applyBtn.className = 'btn btn-primary dyn-btn'; applyBtn.textContent = 'Acknowledge';
  applyBtn.onclick = () => { onApply(result); modal.hide(); };
  footer.prepend(applyBtn);
}

function esc(str) { const d = document.createElement('div'); d.textContent = str == null ? '' : str; return d.innerHTML; }
function aiLoadingHtml(text) { return `<div class="ai-loading"><div class="ai-dot-pulse"><span></span><span></span><span></span></div> ${text}</div>`; }

document.getElementById('r-summary').value = resumeState.summary;
renderExpSelect(); renderSkillSelect(); renderProjectSelect(); renderPreview();

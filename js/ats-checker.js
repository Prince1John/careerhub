Shell.init({ page: 'ats', title: 'ATS Checker' });

const profile = Store.getProfile();

// Prefill CV text from profile so the page feels populated
document.getElementById('cvTextInput').value = buildProfileCvText(profile);

function buildProfileCvText(p) {
  return [
    `${p.firstName} ${p.lastName}`,
    p.title,
    'Summary',
    p.summary,
    'Experience',
    ...p.experience.map(e => `${e.title} at ${e.company}\n${e.bullets.join('\n')}`),
    'Education',
    ...p.education.map(e => `${e.degree}, ${e.school}`),
    'Skills',
    p.skills.map(s => s.name).join(', ')
  ].join('\n\n');
}

document.getElementById('chooseFileBtn').addEventListener('click', () => document.getElementById('fileInput').click());
document.getElementById('fileInput').addEventListener('change', (e) => {
  const f = e.target.files[0];
  if (f) document.getElementById('fileNameDisplay').textContent = `Selected: ${f.name} (file contents not parsed in this prototype — using pasted text instead)`;
});
const uploadZone = document.getElementById('uploadZone');
['dragover', 'dragenter'].forEach(evt => uploadZone.addEventListener(evt, (e) => { e.preventDefault(); uploadZone.classList.add('dragover'); }));
['dragleave', 'drop'].forEach(evt => uploadZone.addEventListener(evt, (e) => { e.preventDefault(); uploadZone.classList.remove('dragover'); }));
uploadZone.addEventListener('drop', (e) => {
  const f = e.dataTransfer.files[0];
  if (f) document.getElementById('fileNameDisplay').textContent = `Dropped: ${f.name} (file contents not parsed in this prototype — using pasted text instead)`;
});

document.getElementById('clearBtn').addEventListener('click', () => {
  document.getElementById('cvTextInput').value = '';
  document.getElementById('jdTextInput').value = '';
  document.getElementById('fileNameDisplay').textContent = '';
  document.getElementById('resultsSection').style.display = 'none';
});

document.getElementById('analyzeBtn').addEventListener('click', async () => {
  const cvText = document.getElementById('cvTextInput').value.trim();
  const jdText = document.getElementById('jdTextInput').value.trim();
  if (!cvText || !jdText) { Toast.show('Add both your CV text and a job description', 'error'); return; }

  document.getElementById('analysisStatus').style.display = 'inline-flex';
  document.getElementById('resultsSection').style.display = 'none';
  const result = await AIService.analyzeATS(cvText, jdText);
  document.getElementById('analysisStatus').style.display = 'none';
  renderResults(result);

  const docs = Store.getDocuments();
  const cvDoc = docs.find(d => d.type === 'cv');
  if (cvDoc) { cvDoc.aiReview = 'reviewed'; Store.upsertDocument(cvDoc); }
});

function scoreColor(score) {
  if (score >= 75) return 'var(--success)';
  if (score >= 50) return 'var(--warning)';
  return 'var(--danger)';
}
function scoreLabel(score) {
  if (score >= 75) return 'Strong match';
  if (score >= 50) return 'Needs improvement';
  return 'Critical gaps';
}

function renderResults(r) {
  document.getElementById('resultsSection').style.display = 'block';
  const color = scoreColor(r.overallScore);
  document.getElementById('scoreNum').textContent = r.overallScore;
  document.getElementById('scoreNum').style.color = color;
  document.getElementById('scoreLabel').textContent = scoreLabel(r.overallScore).toUpperCase();
  document.getElementById('scoreArc').setAttribute('stroke', color);
  const circumference = 452;
  document.getElementById('scoreArc').style.transition = 'stroke-dashoffset 700ms ease';
  document.getElementById('scoreArc').setAttribute('stroke-dashoffset', circumference - (circumference * r.overallScore / 100));

  document.getElementById('scoreSummary').textContent = `Your CV matches ${r.keywordMatchPct}% of the key terms in this job description. ${r.missingKeywords.length ? `${r.missingKeywords.length} relevant keywords were not found.` : 'No major keyword gaps were found.'}`;

  setBar('kwBar', 'kwPct', r.keywordMatchPct);
  setBar('fmtBar', 'fmtPct', r.formattingScore);
  setBar('secBar', 'secPct', r.sectionScore);

  document.getElementById('matchedKeywords').innerHTML = r.matchedKeywords.length
    ? r.matchedKeywords.map(k => `<span class="badge-pill badge-success">${esc(k)}</span>`).join('')
    : '<span class="text-faint">No keyword matches found.</span>';

  document.getElementById('missingKeywords').innerHTML = r.missingKeywords.length
    ? r.missingKeywords.map(m => `
        <div class="mb-2 pb-2" style="border-bottom:1px solid var(--border);">
          <span class="badge-pill badge-warning mb-1">${esc(m.keyword)}</span>
          <div class="text-faint" style="font-size:12px;">${esc(m.explanation)}</div>
        </div>`).join('')
    : '<span class="text-faint">No missing keywords detected.</span>';

  document.getElementById('formattingFeedback').innerHTML = `
    ${r.formattingWarnings.length ? r.formattingWarnings.map(w => `<div class="d-flex gap-2 mb-2"><i class="bi bi-exclamation-triangle" style="color:var(--warning);"></i><span style="font-size:var(--text-sm);">${esc(w)}</span></div>`).join('') : `<div class="d-flex gap-2 mb-2"><i class="bi bi-check2-circle" style="color:var(--success);"></i><span style="font-size:var(--text-sm);">No formatting risks detected.</span></div>`}
    ${r.missingSections.length ? `<div class="d-flex gap-2 mb-2"><i class="bi bi-exclamation-triangle" style="color:var(--warning);"></i><span style="font-size:var(--text-sm);">Missing sections: ${r.missingSections.join(', ')}</span></div>` : `<div class="d-flex gap-2 mb-2"><i class="bi bi-check2-circle" style="color:var(--success);"></i><span style="font-size:var(--text-sm);">All standard sections present.</span></div>`}
    ${r.vagueLanguage.length ? `<div class="d-flex gap-2 mb-2"><i class="bi bi-exclamation-triangle" style="color:var(--warning);"></i><span style="font-size:var(--text-sm);">Vague phrasing found: ${r.vagueLanguage.join(', ')}</span></div>` : ''}
  `;

  document.getElementById('recommendationsList').innerHTML = r.recommendations.map(rec => `<li class="mb-2">${esc(rec)}</li>`).join('');
}

function setBar(barId, pctId, value) {
  document.getElementById(barId).style.width = value + '%';
  document.getElementById(barId).style.background = scoreColor(value);
  document.getElementById(pctId).textContent = value + '%';
}

document.getElementById('applySafeBtn').addEventListener('click', () => {
  Toast.show('Safe recommendations copied to your CV Builder AI Review tab');
});
document.getElementById('runAnotherBtn').addEventListener('click', () => {
  document.getElementById('resultsSection').style.display = 'none';
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

function esc(str) { const d = document.createElement('div'); d.textContent = str == null ? '' : str; return d.innerHTML; }

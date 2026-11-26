Shell.init({ page: 'cover-letter', title: 'Cover Letters' });

let profile = Store.getProfile();
const bodyEl = document.getElementById('cl-body');
bodyEl.value = `I am writing to apply for the Product Designer position at Solace Health. My background in UI and frontend development gives me a strong foundation for understanding both design and implementation.

I would welcome the opportunity to bring my experience to your team.

Thank you for your consideration.`;

function updateWordCount() {
  const words = bodyEl.value.trim().split(/\s+/).filter(Boolean).length;
  document.getElementById('wordCount').textContent = `${words} words`;
}
bodyEl.addEventListener('input', updateWordCount);
updateWordCount();

function getContext() {
  return {
    jobTitle: document.getElementById('cl-jobtitle').value,
    company: document.getElementById('cl-company').value,
    manager: document.getElementById('cl-manager').value,
    tone: document.getElementById('cl-tone').value,
    length: document.getElementById('cl-length').value,
    jobDescription: document.getElementById('cl-jd').value,
    profile
  };
}

document.getElementById('draftLetterAction').addEventListener('click', (e) => {
  e.preventDefault();
  bootstrap.Modal.getOrCreateInstance(document.getElementById('genConfirmModal')).show();
});
document.getElementById('confirmGenerateBtn').addEventListener('click', async () => {
  bootstrap.Modal.getInstance(document.getElementById('genConfirmModal')).hide();
  const results = document.getElementById('clAiResults');
  results.innerHTML = aiLoadingHtml('Drafting your cover letter…');
  const r = await AIService.generateCoverLetter(getContext());
  bodyEl.value = r.draft;
  updateWordCount();
  document.getElementById('aiAssistedBadge').style.display = 'inline-flex';
  results.innerHTML = warningBlock(r);
  Toast.show('Draft generated — review before sending');
});

document.getElementById('improveOpeningAction').addEventListener('click', (e) => runSectionAction(e, 'opening'));
document.getElementById('improveClosingAction').addEventListener('click', (e) => runSectionAction(e, 'closing'));
document.getElementById('confidentAction').addEventListener('click', (e) => runToneAction(e, 'confident'));
document.getElementById('conciseAction').addEventListener('click', (e) => runToneAction(e, 'concise'));

document.getElementById('connectExpAction').addEventListener('click', async (e) => {
  e.preventDefault();
  const results = document.getElementById('clAiResults');
  results.innerHTML = aiLoadingHtml('Connecting your experience to the job requirements…');
  await fakeDelay(900);
  const exp = profile.experience[0];
  const addition = exp ? `\n\nIn my role as ${exp.title} at ${exp.company}, I ${exp.bullets[0].charAt(0).toLowerCase()}${exp.bullets[0].slice(1)}` : '';
  results.innerHTML = `<div class="ai-review-block"><div class="ai-review-head">Suggested addition</div><div style="padding:14px;">
    <div class="ai-review-text suggested mb-2">${esc(addition.trim())}</div>
    <button class="btn btn-primary btn-sm" id="applyConnectBtn">Insert into letter</button>
  </div></div>`;
  document.getElementById('applyConnectBtn').addEventListener('click', () => {
    bodyEl.value += addition; updateWordCount(); document.getElementById('aiAssistedBadge').style.display = 'inline-flex'; Toast.show('Inserted');
  });
});

document.getElementById('checkClaimsAction').addEventListener('click', async (e) => {
  e.preventDefault();
  const results = document.getElementById('clAiResults');
  results.innerHTML = aiLoadingHtml('Checking for unsupported claims…');
  const r = await AIService.checkUnsupportedClaims(bodyEl.value, profile);
  results.innerHTML = `<div class="ai-callout ${r.flagged.length ? '' : ''}">
    <div class="ai-icon"><i class="bi bi-${r.flagged.length ? 'exclamation-triangle' : 'check2'}"></i></div>
    <div class="ai-callout-body">${r.flagged.length ? `Flagged: <strong>${r.flagged.map(esc).join(', ')}</strong>. ${esc(r.note)}` : esc(r.note)}</div>
  </div>`;
});

async function runSectionAction(e, sectionType) {
  e.preventDefault();
  const paragraphs = bodyEl.value.split('\n\n').filter(Boolean);
  const target = sectionType === 'opening' ? paragraphs[0] : paragraphs[paragraphs.length - 1];
  await runAiReview({
    loadingText: 'Preparing suggestions…',
    call: () => AIService.improveCoverLetterSection(target || '', sectionType, document.getElementById('cl-tone').value),
    onApply: (r) => {
      if (sectionType === 'opening') paragraphs[0] = r.suggested; else paragraphs[paragraphs.length - 1] = r.suggested;
      bodyEl.value = paragraphs.join('\n\n');
      updateWordCount();
      document.getElementById('aiAssistedBadge').style.display = 'inline-flex';
    }
  });
}
async function runToneAction(e, tone) {
  e.preventDefault();
  await runAiReview({
    loadingText: 'Adjusting tone…',
    call: () => AIService.improveCoverLetterSection(bodyEl.value, 'letter', tone),
    onApply: (r) => { bodyEl.value = r.suggested; updateWordCount(); document.getElementById('aiAssistedBadge').style.display = 'inline-flex'; }
  });
}

document.getElementById('saveLetterBtn').addEventListener('click', () => {
  Store.upsertDocument({ id: 'doc3', type: 'cover-letter', name: document.getElementById('cl-name').value, template: 'Standard', lastEdited: new Date().toISOString(), status: 'Complete', aiReview: 'not-run', targetRole: document.getElementById('cl-jobtitle').value });
  Toast.show('Cover letter saved');
});
document.getElementById('copyLetterBtn').addEventListener('click', () => {
  navigator.clipboard.writeText(bodyEl.value).then(() => Toast.show('Copied to clipboard'));
});
document.getElementById('downloadLetterBtn').addEventListener('click', () => Toast.show('This prototype simulates PDF export — connect a backend to enable real downloads.'));

function warningBlock(r) {
  return `<div class="ai-review-block"><div class="ai-review-reason"><i class="bi bi-info-circle"></i> ${esc(r.reason)}</div>${(r.warnings || []).map(w => `<div class="ai-review-reason" style="color:var(--warning);"><i class="bi bi-exclamation-triangle"></i> ${esc(w)}</div>`).join('')}</div>`;
}

async function runAiReview({ loadingText, call, onApply }) {
  const results = document.getElementById('clAiResults');
  results.innerHTML = aiLoadingHtml(loadingText);
  const result = await call();
  results.innerHTML = `
    <div class="ai-review-block">
      <div class="ai-review-body">
        <div><div class="ai-review-col-label original">Original</div><div class="ai-review-text">${esc(result.original || '(none)')}</div></div>
        <div><div class="ai-review-col-label suggested">Suggested</div><div class="ai-review-text suggested">${esc(result.suggested)}</div></div>
      </div>
      <div class="ai-review-reason"><i class="bi bi-info-circle"></i> ${esc(result.reason)}</div>
      <div class="ai-review-actions">
        <button class="btn btn-primary btn-sm" id="applyAiSectionBtn">Apply</button>
        <button class="btn btn-ghost btn-sm" id="rejectAiSectionBtn">Reject</button>
      </div>
    </div>`;
  document.getElementById('applyAiSectionBtn').addEventListener('click', () => { onApply(result); Toast.show('Applied'); });
  document.getElementById('rejectAiSectionBtn').addEventListener('click', () => { results.innerHTML = ''; Toast.show('Suggestion rejected'); });
}

function esc(str) { const d = document.createElement('div'); d.textContent = str == null ? '' : str; return d.innerHTML; }
function aiLoadingHtml(text) { return `<div class="ai-loading"><div class="ai-dot-pulse"><span></span><span></span><span></span></div> ${text}</div>`; }

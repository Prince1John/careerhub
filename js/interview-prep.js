Shell.init({ page: 'interview', title: 'Interview Prep' });

const profile = Store.getProfile();
let questions = [];
let answers = Store.getInterviewAnswers();

const apps = Store.getApplications();
document.getElementById('setupApp').innerHTML += apps.map(a => `<option value="${a.id}">${esc(a.company)} — ${esc(a.title)}</option>`).join('');
document.getElementById('setupApp').addEventListener('change', (e) => {
  const app = apps.find(a => a.id === e.target.value);
  if (app) { document.getElementById('setupRole').value = app.title; document.getElementById('setupJd').value = app.jobDescription || ''; }
});

document.getElementById('generateQuestionsBtn').addEventListener('click', async () => {
  const btn = document.getElementById('generateQuestionsBtn');
  btn.disabled = true; btn.innerHTML = '<div class="ai-dot-pulse d-inline-flex"><span></span><span></span><span></span></div> Generating…';
  const role = document.getElementById('setupRole').value;
  const type = document.getElementById('setupType').value;
  const jd = document.getElementById('setupJd').value;
  const result = await AIService.generateInterviewQuestions(role, jd, type);
  questions = result.questions;
  btn.disabled = false; btn.innerHTML = '<i class="bi bi-stars"></i> Generate questions';
  Toast.show(result.note);
  renderQuestions();
});

function renderQuestions() {
  const list = document.getElementById('questionList');
  const empty = document.getElementById('questionsEmptyState');
  document.getElementById('questionCountBadge').textContent = `${questions.length} questions`;

  if (!questions.length) {
    list.innerHTML = '';
    empty.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon"><i class="bi bi-chat-quote"></i></div>
        <h3>No questions yet</h3>
        <p>Set up your role and interview type, then generate a practice set of questions.</p>
      </div>`;
    updateDashboard();
    return;
  }
  empty.innerHTML = '';
  list.innerHTML = questions.map(q => {
    const saved = answers[q.id];
    return `
    <div class="q-card">
      <div class="d-flex justify-content-between align-items-start mb-2">
        <div>
          <span class="badge-pill badge-neutral mb-2">${cap(q.category)}</span>
          <div class="fw-bold" style="font-size:var(--text-sm);">${esc(q.text)}</div>
        </div>
        <span class="text-faint" style="font-size:12px;"><span class="difficulty-dot" style="background:${q.difficulty === 'Medium' ? 'var(--warning)' : 'var(--ink-faint)'}"></span>${q.difficulty}</span>
      </div>
      <textarea class="form-control mb-2 answer-input" data-id="${q.id}" rows="3" placeholder="Type your answer…">${esc(saved ? saved.answer : '')}</textarea>
      <div class="d-flex gap-2 flex-wrap">
        <button class="btn btn-secondary btn-sm save-answer-btn" data-id="${q.id}"><i class="bi bi-save"></i> Save answer</button>
        <button class="btn btn-secondary btn-sm mark-practiced-btn" data-id="${q.id}"><i class="bi bi-check2"></i> ${saved && saved.practiced ? 'Practiced ✓' : 'Mark as practiced'}</button>
        <button class="btn btn-ai-outline btn-sm feedback-btn" data-id="${q.id}"><i class="bi bi-stars"></i> AI feedback</button>
      </div>
      <div id="feedback-inline-${q.id}"></div>
    </div>`;
  }).join('');

  document.querySelectorAll('.save-answer-btn').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.id;
    const text = document.querySelector(`.answer-input[data-id="${id}"]`).value;
    answers[id] = { ...(answers[id] || {}), answer: text };
    Store.saveInterviewAnswer(id, answers[id]);
    Toast.show('Answer saved'); updateDashboard();
  }));
  document.querySelectorAll('.mark-practiced-btn').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.id;
    answers[id] = { ...(answers[id] || {}), practiced: true };
    Store.saveInterviewAnswer(id, answers[id]);
    renderQuestions();
  }));
  document.querySelectorAll('.feedback-btn').forEach(b => b.addEventListener('click', async () => {
    const id = b.dataset.id;
    const q = questions.find(x => x.id === id);
    const answerText = document.querySelector(`.answer-input[data-id="${id}"]`).value.trim();
    if (!answerText) return Toast.show('Write an answer first', 'error');
    const modalBody = document.getElementById('feedbackModalBody');
    modalBody.innerHTML = aiLoadingHtml('Reviewing your profile…');
    bootstrap.Modal.getOrCreateInstance(document.getElementById('feedbackModal')).show();
    const fb = await AIService.reviewInterviewAnswer(q.text, answerText, { profile });
    modalBody.innerHTML = `
      <p class="text-soft mb-3"><strong>Question:</strong> ${esc(q.text)}</p>
      <div class="mb-3"><div class="fw-bold mb-1" style="font-size:var(--text-sm); color:var(--success);">Strengths</div><ul style="font-size:var(--text-sm); padding-left:18px;">${fb.strengths.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>
      ${fb.improvements.length ? `<div class="mb-3"><div class="fw-bold mb-1" style="font-size:var(--text-sm); color:var(--warning);">Areas to improve</div><ul style="font-size:var(--text-sm); padding-left:18px;">${fb.improvements.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>` : ''}
      <div class="row g-2 mb-3">
        <div class="col-md-4"><div class="text-faint" style="font-size:11px; font-weight:700;">CLARITY</div><div style="font-size:var(--text-sm);">${esc(fb.clarityFeedback)}</div></div>
        <div class="col-md-4"><div class="text-faint" style="font-size:11px; font-weight:700;">RELEVANCE</div><div style="font-size:var(--text-sm);">${esc(fb.relevanceFeedback)}</div></div>
        <div class="col-md-4"><div class="text-faint" style="font-size:11px; font-weight:700;">STRUCTURE</div><div style="font-size:var(--text-sm);">${esc(fb.structureFeedback)}</div></div>
      </div>
      ${fb.unsupportedClaims.length ? `<div class="ai-review-reason mb-2" style="color:var(--warning); border:none; padding:0;"><i class="bi bi-exclamation-triangle"></i> Unverified figures mentioned: ${fb.unsupportedClaims.join(', ')}</div>` : ''}
      <div class="ai-callout"><div class="ai-icon"><i class="bi bi-arrow-return-right"></i></div><div class="ai-callout-body"><strong>Suggested follow-up:</strong> ${esc(fb.suggestedFollowUp)}</div></div>
    `;
  }));
}

function updateDashboard() {
  const total = questions.length;
  const saved = Object.keys(answers).filter(id => questions.some(q => q.id === id) && answers[id].answer).length;
  const practiced = Object.values(answers).filter(a => a.practiced).length;
  document.getElementById('dashCompleted').textContent = `${practiced} / ${total || 0}`;
  document.getElementById('dashProgressBar').style.width = total ? Math.round((practiced / total) * 100) + '%' : '0%';
  document.getElementById('dashSaved').textContent = saved;
  document.getElementById('dashConfidence').textContent = practiced === 0 ? 'Just getting started' : practiced < 3 ? 'Building confidence' : 'Feeling ready';
}

function esc(str) { const d = document.createElement('div'); d.textContent = str == null ? '' : str; return d.innerHTML; }
function cap(s) { return s.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '); }
function aiLoadingHtml(text) { return `<div class="ai-loading"><div class="ai-dot-pulse"><span></span><span></span><span></span></div> ${text}</div>`; }

renderQuestions();

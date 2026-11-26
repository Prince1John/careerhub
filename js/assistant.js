Shell.init({ page: 'assistant', title: 'AI Career Assistant' });

const CONTEXT_LABELS = {
  profile: 'Using your Career Profile as context.',
  cv: 'Using your CV — "CV — Software Developer" — as context.',
  resume: 'Using your Resume — "Resume — Frontend Developer" — as context.',
  letter: 'Using your Cover Letter — "Cover Letter — Product Designer" — as context.',
  jd: 'Paste a job description in your message and I\'ll use it as context for this conversation.',
  application: 'Using your saved job applications as context.',
  answer: 'Using your saved interview answers as context.'
};

const SUGGESTED_PROMPTS = [
  'How do I write a strong CV summary?',
  'What makes a resume ATS-friendly?',
  'How should I prepare for a behavioral interview?',
  'Help me write a LinkedIn headline',
  'How long should a cover letter be?',
  'What\'s the STAR method?'
];

let activeContext = 'profile';
let conversation = [];

function renderContextBanner() {
  const banner = document.getElementById('activeContextBanner');
  banner.style.display = 'flex';
  banner.innerHTML = `<i class="bi bi-info-circle"></i><span>${CONTEXT_LABELS[activeContext]}</span>`;
}

document.getElementById('contextSelector').addEventListener('click', (e) => {
  const btn = e.target.closest('.context-chip-btn');
  if (!btn) return;
  document.querySelectorAll('.context-chip-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  activeContext = btn.dataset.ctx;
  renderContextBanner();
});

function renderSuggestedPrompts() {
  document.getElementById('suggestedPromptsPanel').innerHTML = SUGGESTED_PROMPTS.map(p => `<button class="ai-prompt-chip">${p}</button>`).join('');
  document.querySelectorAll('#suggestedPromptsPanel .ai-prompt-chip').forEach(chip => {
    chip.addEventListener('click', () => { document.getElementById('assistantInput').value = chip.textContent; sendMessage(); });
  });
}

function renderHistory() {
  const list = Store.getConversations();
  const wrap = document.getElementById('historyList');
  if (!list.length) { wrap.innerHTML = `<span class="text-faint">No saved conversations yet.</span>`; return; }
  wrap.innerHTML = list.slice(-5).reverse().map(c => `<div class="border rounded p-2" style="border-color:var(--border) !important; font-size:12px;">${esc(c.preview)}</div>`).join('');
}

function renderConvo() {
  const wrap = document.getElementById('assistantConvo');
  if (!conversation.length) {
    wrap.innerHTML = `
      <div class="ai-msg from-ai mb-3">
        <div class="ai-msg-avatar"><i class="bi bi-stars"></i></div>
        <div class="ai-msg-bubble">Hi Alex — I'm your AI Career Assistant. Pick a context above, then ask me anything about your CV, resume, cover letters, ATS optimization, or interview prep.</div>
      </div>`;
    return;
  }
  wrap.innerHTML = conversation.map(m => `
    <div class="ai-msg ${m.from === 'ai' ? 'from-ai' : 'from-user'} mb-3">
      <div class="ai-msg-avatar">${m.from === 'ai' ? '<i class="bi bi-stars"></i>' : 'AM'}</div>
      <div class="ai-msg-bubble" style="max-width:640px;">${m.html}</div>
    </div>`).join('');
  wrap.scrollTop = wrap.scrollHeight;
}

async function sendMessage() {
  const input = document.getElementById('assistantInput');
  const text = input.value.trim();
  if (!text) return;
  conversation.push({ from: 'user', html: esc(text) });
  input.value = '';
  renderConvo();

  conversation.push({ from: 'ai', html: aiLoadingHtml('Preparing suggestions…') });
  renderConvo();

  await fakeDelay(1100);
  const reply = buildReply(text);
  conversation[conversation.length - 1] = { from: 'ai', html: reply };
  renderConvo();

  const convos = Store.getConversations();
  convos.push({ preview: text.slice(0, 60), date: new Date().toISOString() });
  Store.saveConversations(convos);
  renderHistory();
}

function buildReply(text) {
  const base = Shell._simulateGenericReply(text);
  const actions = `
    <div class="d-flex gap-2 flex-wrap mt-2">
      <button class="btn btn-secondary btn-sm">Copy response</button>
      <button class="btn btn-ghost btn-sm">Regenerate</button>
    </div>
    <div class="d-flex gap-2 mt-2" style="font-size:11px; color:var(--ink-faint);">
      Was this helpful? <i class="bi bi-hand-thumbs-up"></i> <i class="bi bi-hand-thumbs-down"></i>
    </div>`;
  return `${base}${actions}`;
}

document.getElementById('assistantSendBtn').addEventListener('click', sendMessage);
document.getElementById('assistantInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
});
document.getElementById('assistantClearBtn').addEventListener('click', () => {
  conversation = []; renderConvo(); Toast.show('Conversation cleared');
});

function esc(str) { const d = document.createElement('div'); d.textContent = str; return d.innerHTML; }
function aiLoadingHtml(text) { return `<div class="ai-loading" style="background:none;border:none;padding:0;"><div class="ai-dot-pulse"><span></span><span></span><span></span></div> ${text}</div>`; }

renderContextBanner();
renderSuggestedPrompts();
renderHistory();
renderConvo();

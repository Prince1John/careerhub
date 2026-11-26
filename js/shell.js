/* ============================================================
   CareerHub — App Shell
   Renders sidebar + topbar + global AI assistant panel.
   Call Shell.init({ page, title }) at the top of each page.
   ============================================================ */

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'bi-grid-1x2', href: 'dashboard.html' },
  { id: 'profile', label: 'Career Profile', icon: 'bi-person-badge', href: 'profile.html' },
  { id: 'assistant', label: 'AI Career Assistant', icon: 'bi-stars', href: 'assistant.html', ai: true },
  { id: 'cv', label: 'CV Builder', icon: 'bi-file-earmark-text', href: 'cv-builder.html' },
  { id: 'resume', label: 'Resume Builder', icon: 'bi-file-earmark-person', href: 'resume-builder.html' },
  { id: 'cover-letter', label: 'Cover Letters', icon: 'bi-envelope-paper', href: 'cover-letter.html' },
  { id: 'ats', label: 'ATS Checker', icon: 'bi-check2-square', href: 'ats-checker.html' },
  { id: 'applications', label: 'Job Applications', icon: 'bi-briefcase', href: 'applications.html' },
  { id: 'interview', label: 'Interview Prep', icon: 'bi-chat-quote', href: 'interview-prep.html' },
  { id: 'settings', label: 'Settings', icon: 'bi-gear', href: 'settings.html' }
];

const AI_PROMPTS_BY_PAGE = {
  dashboard: ['What should I complete next?', 'Improve my profile', 'Help me tailor my CV'],
  profile: ['Improve my professional summary', 'Suggest skills based on my experience', 'Review my work experience bullets'],
  assistant: ['How do I write a strong CV summary?', 'What makes a resume ATS-friendly?', 'How should I prepare for a behavioral interview?'],
  cv: ['Improve my summary', 'Rewrite this experience bullet', 'Suggest relevant skills'],
  resume: ['Generate a summary from my profile', 'Tailor my resume to a job description', 'Which experience should I prioritize?'],
  'cover-letter': ['Draft a cover letter', 'Make the tone more confident', 'Check for unsupported claims'],
  ats: ['Explain my ATS score', 'Help me address missing keywords', 'Show me which recommendations are safe to use'],
  applications: ['Analyze this job description', 'Which CV should I use for this application?', 'What should I prepare for this interview?'],
  interview: ['Give me feedback on this answer', 'Ask me a follow-up question', 'Help me structure my response'],
  settings: ['What does enabling AI context sharing do?']
};

const Shell = {
  currentPage: null,

  init({ page, title }) {
    Store.seedIfNeeded();
    this.currentPage = page;
    this._renderShell(title);
    this._bindGlobalEvents();
    this._renderAiPanel(page);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.closeAiPanel();
    });
  },

  _renderShell(title) {
    const root = document.getElementById('app-shell-root');
    const pageBody = root.innerHTML; // page-specific content authored inside #app-shell-root
    root.innerHTML = '';

    const shell = document.createElement('div');
    shell.className = 'app-shell';
    shell.id = 'appShell';

    shell.innerHTML = `
      <div class="sidebar-scrim" id="sidebarScrim"></div>
      <aside class="sidebar" aria-label="Main navigation">
        <div class="sidebar-brand">
          <div class="brand-mark">CH</div>
          <span class="brand-name">CareerHub</span>
        </div>
        <nav class="sidebar-nav">
          <div class="nav-section-label">Workspace</div>
          ${NAV_ITEMS.slice(0, 2).map(item => this._navItemHtml(item)).join('')}
          <div class="nav-section-label">AI</div>
          ${this._navItemHtml(NAV_ITEMS[2])}
          <div class="nav-section-label">Documents</div>
          ${NAV_ITEMS.slice(3, 6).map(item => this._navItemHtml(item)).join('')}
          <div class="nav-section-label">Job search</div>
          ${NAV_ITEMS.slice(6, 9).map(item => this._navItemHtml(item)).join('')}
          <div class="nav-section-label">Account</div>
          ${this._navItemHtml(NAV_ITEMS[9])}
        </nav>
        <div class="sidebar-foot">
          <button class="collapse-btn" id="collapseBtn" aria-label="Collapse sidebar">
            <i class="bi bi-layout-sidebar"></i>
            <span class="sidebar-foot-text">Collapse</span>
          </button>
        </div>
      </aside>

      <div class="main-col">
        <header class="topbar">
          <button class="hamburger-btn" id="hamburgerBtn" aria-label="Open navigation menu"><i class="bi bi-list"></i></button>
          <span class="topbar-title">${title}</span>
          <div class="topbar-search" role="search">
            <i class="bi bi-search"></i>
            <input type="search" placeholder="Search documents, applications…" aria-label="Search">
          </div>
          <div class="topbar-spacer"></div>
          <button class="ask-ai-btn" id="askAiBtn"><i class="bi bi-stars"></i> Ask AI</button>
          <button class="icon-btn" aria-label="Notifications"><i class="bi bi-bell"></i><span class="notif-dot"></span></button>
          <button class="user-menu-btn" aria-label="Account menu" id="userMenuBtn">
            <span class="avatar sm">AM</span>
            <i class="bi bi-chevron-down" style="font-size:11px;color:var(--ink-faint)"></i>
          </button>
        </header>
        <div id="pageBody"></div>
      </div>
    `;

    root.appendChild(shell);
    document.getElementById('pageBody').innerHTML = pageBody;

    // Skip link for accessibility
    const skip = document.createElement('a');
    skip.href = '#pageBody';
    skip.className = 'skip-link';
    skip.textContent = 'Skip to content';
    document.body.insertBefore(skip, document.body.firstChild);

    // toast stack
    const toastStack = document.createElement('div');
    toastStack.className = 'toast-stack';
    toastStack.id = 'toastStack';
    document.body.appendChild(toastStack);
  },

  _navItemHtml(item) {
    const active = item.id === this.currentPage;
    return `
      <a class="nav-item ${active ? 'active' : ''} ${item.ai ? 'nav-ai' : ''}" href="${item.href}">
        <i class="bi ${item.icon}"></i>
        <span class="nav-label">${item.label}</span>
      </a>`;
  },

  _bindGlobalEvents() {
    const shell = document.getElementById('appShell');
    const collapseBtn = document.getElementById('collapseBtn');
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const scrim = document.getElementById('sidebarScrim');
    const askAiBtn = document.getElementById('askAiBtn');

    if (collapseBtn) collapseBtn.addEventListener('click', () => shell.classList.toggle('collapsed'));
    if (hamburgerBtn) hamburgerBtn.addEventListener('click', () => shell.classList.add('mobile-nav-open'));
    if (scrim) scrim.addEventListener('click', () => shell.classList.remove('mobile-nav-open'));
    if (askAiBtn) askAiBtn.addEventListener('click', () => this.openAiPanel());

    const prefs = Store.getPrefs();
    if (askAiBtn && prefs.showAiButton === false) askAiBtn.style.display = 'none';
  },

  /* ---------------- Global AI Assistant Panel ---------------- */

  _renderAiPanel(page) {
    const backdrop = document.createElement('div');
    backdrop.className = 'ai-panel-backdrop';
    backdrop.id = 'aiPanelBackdrop';
    backdrop.addEventListener('click', () => this.closeAiPanel());
    document.body.appendChild(backdrop);

    const panel = document.createElement('div');
    panel.className = 'ai-panel';
    panel.id = 'aiPanel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'AI Career Assistant');

    const prompts = AI_PROMPTS_BY_PAGE[page] || AI_PROMPTS_BY_PAGE.dashboard;

    panel.innerHTML = `
      <div class="ai-panel-head">
        <div class="ai-icon"><i class="bi bi-stars"></i></div>
        <div>
          <div class="ai-panel-title">AI Career Assistant</div>
          <div class="ai-panel-sub">Simulated for this prototype</div>
        </div>
        <button class="icon-btn" style="margin-left:auto" id="aiPanelCloseBtn" aria-label="Close assistant"><i class="bi bi-x-lg"></i></button>
      </div>
      <div class="ai-panel-body" id="aiPanelBody">
        <div class="ai-msg from-ai">
          <div class="ai-msg-avatar"><i class="bi bi-stars"></i></div>
          <div class="ai-msg-bubble">Hi! I can help with your CV, resume, cover letters, ATS results, and interview prep. What would you like help with?</div>
        </div>
        <div id="aiPromptChips">
          ${prompts.map(p => `<button class="ai-prompt-chip">${p}</button>`).join('')}
        </div>
      </div>
      <div class="ai-panel-foot">
        <div class="ai-input-row">
          <textarea id="aiPanelInput" rows="1" placeholder="Ask the assistant…" aria-label="Message the AI assistant"></textarea>
          <button class="ai-send-btn" id="aiPanelSend" aria-label="Send message"><i class="bi bi-send"></i></button>
        </div>
        <div class="ai-panel-foot-links">
          <button id="aiClearBtn"><i class="bi bi-arrow-counterclockwise"></i> Clear conversation</button>
          <span class="text-faint" style="font-size:11px;">${AIService.disclaimer}</span>
        </div>
      </div>
    `;
    document.body.appendChild(panel);

    document.getElementById('aiPanelCloseBtn').addEventListener('click', () => this.closeAiPanel());
    document.getElementById('aiClearBtn').addEventListener('click', () => this._clearAiConversation());
    document.getElementById('aiPanelSend').addEventListener('click', () => this._sendAiPanelMessage());
    document.getElementById('aiPanelInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); this._sendAiPanelMessage(); }
    });
    panel.querySelectorAll('.ai-prompt-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        document.getElementById('aiPanelInput').value = chip.textContent;
        this._sendAiPanelMessage();
      });
    });
  },

  openAiPanel() {
    document.getElementById('aiPanelBackdrop').classList.add('show');
    document.getElementById('aiPanel').classList.add('show');
    setTimeout(() => document.getElementById('aiPanelInput').focus(), 250);
  },
  closeAiPanel() {
    const backdrop = document.getElementById('aiPanelBackdrop');
    const panel = document.getElementById('aiPanel');
    if (backdrop) backdrop.classList.remove('show');
    if (panel) panel.classList.remove('show');
  },
  _clearAiConversation() {
    const body = document.getElementById('aiPanelBody');
    body.innerHTML = `
      <div class="ai-msg from-ai">
        <div class="ai-msg-avatar"><i class="bi bi-stars"></i></div>
        <div class="ai-msg-bubble">Conversation cleared. What would you like help with?</div>
      </div>`;
    Toast.show('Conversation cleared');
  },
  async _sendAiPanelMessage() {
    const input = document.getElementById('aiPanelInput');
    const text = input.value.trim();
    if (!text) return;
    const body = document.getElementById('aiPanelBody');
    const chips = document.getElementById('aiPromptChips');
    if (chips) chips.remove();

    body.insertAdjacentHTML('beforeend', `
      <div class="ai-msg from-user">
        <div class="ai-msg-avatar">AM</div>
        <div class="ai-msg-bubble">${escapeHtml(text)}</div>
      </div>`);
    input.value = '';
    body.scrollTop = body.scrollHeight;

    const loadingId = 'load-' + Date.now();
    body.insertAdjacentHTML('beforeend', `
      <div class="ai-msg from-ai" id="${loadingId}">
        <div class="ai-msg-avatar"><i class="bi bi-stars"></i></div>
        <div class="ai-msg-bubble"><div class="ai-loading" style="background:none;border:none;padding:0;"><div class="ai-dot-pulse"><span></span><span></span><span></span></div> Thinking…</div></div>
      </div>`);
    body.scrollTop = body.scrollHeight;

    await fakeDelay(1000);
    const reply = this._simulateGenericReply(text);
    document.getElementById(loadingId).querySelector('.ai-msg-bubble').innerHTML = reply;
    body.scrollTop = body.scrollHeight;
  },

  _simulateGenericReply(question) {
    const q = question.toLowerCase();
    if (q.includes('next') || q.includes('what should i')) {
      const pct = Store.profileCompletion();
      return `Your profile is ${pct}% complete. A good next step: add a measurable detail to your most recent work experience, then run an ATS check against a job description you're targeting.`;
    }
    if (q.includes('summary')) {
      return `A strong summary names your role, 2–3 core skills, and what kind of work you're looking for next — using only your actual experience. Want me to draft one from your profile in the CV Builder?`;
    }
    if (q.includes('interview')) {
      return `For interview prep, structure answers with the STAR method: Situation, Task, Action, Result. Head to Interview Prep to generate role-specific questions and get feedback on your answers.`;
    }
    if (q.includes('tailor') || q.includes('keyword') || q.includes('ats')) {
      return `Paste the job description into the ATS Checker or CV Builder's tailoring tool — I'll compare it against your profile and point out real gaps, without suggesting you add anything you haven't actually done.`;
    }
    if (q.includes('cover letter')) {
      return `In Cover Letters, I can draft an opening using your selected experience and the job details you provide. You'll always get a chance to review it before using it.`;
    }
    return `Good question. This is a simulated response for the prototype — in each builder page you'll find AI actions scoped to that task, like improving a summary or reviewing an interview answer. ${AIService.disclaimer}`;
  }
};

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* ---------------- Toasts ---------------- */
const Toast = {
  show(message, type = 'success') {
    const stack = document.getElementById('toastStack');
    if (!stack) return;
    const el = document.createElement('div');
    el.className = 'app-toast' + (type === 'error' ? ' err' : '');
    el.innerHTML = `<i class="bi ${type === 'error' ? 'bi-exclamation-circle-fill' : 'bi-check-circle-fill'}"></i><span>${message}</span>`;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 200ms ease';
      setTimeout(() => el.remove(), 220);
    }, 2600);
  }
};

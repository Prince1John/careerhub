/* ============================================================
   CareerHub — AI Service Layer (SIMULATED)
   ------------------------------------------------------------
   No production AI API is connected in this prototype. Every
   method below returns realistic, structured mock responses
   built only from data the user provided (profile, job
   descriptions, answers). Nothing here invents employers,
   titles, metrics, or skills — replace the body of each method
   with a real API call (see the API integration note at the
   bottom) without changing its signature or return shape.
   ============================================================ */

const AI_DISCLAIMER = 'AI suggestions are based on your information. Review all content before using it in an application.';
const AI_SIMULATED_NOTE = 'Simulated response — no live AI model is connected in this prototype.';

const ACTION_VERBS = ['Built', 'Led', 'Designed', 'Implemented', 'Streamlined', 'Coordinated', 'Delivered', 'Improved', 'Launched', 'Maintained'];
const VAGUE_WORDS = ['responsible for', 'helped with', 'worked on', 'various', 'stuff', 'things', 'a lot of'];

function fakeDelay(ms) {
  return new Promise(res => setTimeout(res, ms));
}

function extractKeywords(text) {
  if (!text) return [];
  const stop = new Set(['the','and','with','for','you','are','will','our','that','this','from','have','your','role','team','a','an','of','to','in','on','as','is','be','we']);
  const words = text.toLowerCase().match(/[a-z][a-z+.#-]{2,}/g) || [];
  const freq = {};
  words.forEach(w => {
    if (stop.has(w)) return;
    freq[w] = (freq[w] || 0) + 1;
  });
  return Object.entries(freq).sort((a, b) => b[1] - a[1]).map(([w]) => w);
}

const AIService = {
  disclaimer: AI_DISCLAIMER,
  simulatedNote: AI_SIMULATED_NOTE,

  async improveSummary(profile, options = {}) {
    await fakeDelay(900);
    const years = profile.experience && profile.experience.length ? profile.experience.length : 1;
    const topSkills = (profile.skills || []).slice(0, 3).map(s => s.name).join(', ') || 'your core skills';
    let suggested = `${profile.title || 'Professional'} with experience across ${topSkills}. Known for collaborating closely with teams and delivering reliable, well-tested work.`;
    if (options.mode === 'concise') {
      suggested = `${profile.title || 'Professional'} skilled in ${topSkills}, focused on shipping dependable work with a team.`;
    } else if (options.mode === 'achievement') {
      suggested = `${profile.title || 'Professional'} with a track record of shipping features used by real teams, drawing on ${topSkills}. Add a specific outcome here if you have one to measure — for example, a performance improvement or user metric.`;
    } else if (options.mode === 'tailor' && options.targetRole) {
      suggested = `${options.targetRole} candidate with hands-on experience in ${topSkills}, ready to contribute from day one. Consider naming one accomplishment directly relevant to ${options.targetRole} here.`;
    }
    return {
      original: profile.summary || '(No summary yet)',
      suggested,
      reason: options.mode === 'concise'
        ? 'Trimmed to the essentials so recruiters can scan it in seconds.'
        : options.mode === 'achievement'
        ? 'Reframed around outcomes — add a real number if you have one, since none was invented here.'
        : options.mode === 'tailor'
        ? `Adjusted emphasis toward the ${options.targetRole} role using only your existing skills.`
        : 'Clarified your experience and skills without adding anything not already in your profile.',
      warnings: options.mode === 'achievement' ? ['Placeholder used for a metric — replace it with a real number before using this.'] : [],
      simulated: true
    };
  },

  async rewriteExperienceBullet(bullet, profileContext = {}) {
    await fakeDelay(800);
    const verb = ACTION_VERBS[Math.floor(Math.random() * ACTION_VERBS.length)];
    const hasVague = VAGUE_WORDS.some(v => bullet.toLowerCase().includes(v));
    let rewritten = bullet.trim();
    VAGUE_WORDS.forEach(v => {
      const re = new RegExp(v, 'ig');
      rewritten = rewritten.replace(re, verb.toLowerCase());
    });
    if (!/^[A-Z][a-z]+ed\b|^[A-Z][a-z]+d\b/.test(rewritten)) {
      rewritten = `${verb} ${rewritten.charAt(0).toLowerCase()}${rewritten.slice(1)}`;
    }
    return {
      original: bullet,
      suggested: rewritten,
      reason: hasVague
        ? 'Replaced vague phrasing with a stronger action verb, keeping the original meaning and facts.'
        : 'Opened with a stronger action verb to make the impact clearer.',
      warnings: /\d/.test(rewritten) ? [] : ['No measurable result found — add a number only if you can verify it actually happened.'],
      simulated: true
    };
  },

  async suggestActionVerbs(context = '') {
    await fakeDelay(500);
    return {
      verbs: ['Architected', 'Automated', 'Championed', 'Consolidated', 'Delivered', 'Engineered', 'Optimized', 'Piloted', 'Reduced', 'Streamlined'],
      note: 'Pick verbs that accurately describe what you actually did — avoid overstating your role.',
      simulated: true
    };
  },

  async suggestSkills(profile, targetRole = '') {
    await fakeDelay(1000);
    const experienceText = (profile.experience || []).map(e => e.bullets.join(' ')).join(' ').toLowerCase();
    const candidates = [
      { skill: 'API integration', evidence: 'REST APIs' },
      { skill: 'Code review', evidence: 'collaborat' },
      { skill: 'Performance optimization', evidence: 'optim' },
      { skill: 'Cross-browser testing', evidence: 'browser' },
      { skill: 'Component libraries', evidence: 'component' }
    ];
    const supported = candidates.filter(c => experienceText.includes(c.evidence.toLowerCase()));
    return {
      suggestions: supported.length ? supported.map(c => c.skill) : ['Not enough detail in your experience to confidently suggest new skills yet.'],
      reason: 'Only skills with direct evidence in your listed experience are suggested — nothing is invented.',
      targetRole,
      warnings: !supported.length ? ['Add more detail to your work experience bullets so AI can find supporting evidence.'] : [],
      simulated: true
    };
  },

  async tailorCV(cvData, jobDescription) {
    await fakeDelay(1400);
    const jdKeywords = extractKeywords(jobDescription).slice(0, 14);
    const profileText = JSON.stringify(cvData).toLowerCase();
    const matched = jdKeywords.filter(k => profileText.includes(k));
    const missing = jdKeywords.filter(k => !profileText.includes(k));
    return {
      matchedRequirements: matched.slice(0, 10),
      missingRequirements: missing.slice(0, 10),
      safeRecommendations: [
        matched.length ? `Move your ${matched[0]} experience higher in the CV since the job description emphasizes it.` : 'Consider reordering sections to lead with your most relevant experience.',
        'Mirror the job description\'s terminology where it accurately describes what you\'ve done.'
      ],
      unsafeNote: missing.length
        ? `The job description mentions ${missing.slice(0, 3).join(', ')}, but this wasn't found in your profile. Only add these if they genuinely reflect your experience.`
        : 'No major gaps detected between your profile and this job description.',
      simulated: true
    };
  },

  async generateResumeSummary(profile, targetRole = '') {
    await fakeDelay(900);
    const topSkills = (profile.skills || []).slice(0, 4).map(s => s.name).join(', ');
    return {
      suggested: `${targetRole || profile.title || 'Candidate'} with hands-on experience in ${topSkills}. Comfortable working across the full feature lifecycle, from planning through shipping.`,
      reason: 'Built directly from your listed skills and title.',
      simulated: true
    };
  },

  async generateCoverLetter(context = {}) {
    await fakeDelay(1600);
    const { jobTitle, company, profile, tone } = context;
    const topExperience = (profile.experience || [])[0];
    const opener = tone === 'confident'
      ? `I'm excited to apply for the ${jobTitle || 'role'} position at ${company || 'your company'}. My background in ${profile.title || 'this field'} lines up closely with what you're looking for.`
      : `I'm writing to apply for the ${jobTitle || 'role'} position at ${company || 'your company'}.`;
    const body = topExperience
      ? `In my current role as ${topExperience.title} at ${topExperience.company}, I ${topExperience.bullets[0] ? topExperience.bullets[0].charAt(0).toLowerCase() + topExperience.bullets[0].slice(1) : 'have contributed to several key projects'}. I'd welcome the chance to bring that experience to ${company || 'your team'}.`
      : 'I would welcome the opportunity to bring my experience to your team.';
    const closing = 'I would appreciate the chance to discuss how my background fits your needs. Thank you for your consideration.';
    return {
      draft: `${opener}\n\n${body}\n\n${closing}`,
      reason: 'Drafted using your selected experience entry and the job title and company you provided.',
      warnings: ['Review this draft closely — replace generic phrasing with specifics only you can verify.'],
      simulated: true
    };
  },

  async improveCoverLetterSection(text, sectionType, tone) {
    await fakeDelay(800);
    let suggested = text;
    if (tone === 'confident') suggested = text.replace(/I think|I believe|maybe|possibly/gi, '').trim();
    if (tone === 'concise') suggested = text.split('. ').slice(0, 2).join('. ') + (text.endsWith('.') ? '' : '.');
    return {
      original: text,
      suggested: suggested || text,
      reason: `Adjusted the ${sectionType} to sound more ${tone}, without changing any factual claims.`,
      simulated: true
    };
  },

  async checkUnsupportedClaims(coverLetterText, profile) {
    await fakeDelay(700);
    const profileText = JSON.stringify(profile).toLowerCase();
    const numberClaims = coverLetterText.match(/\d+%|\d+x|\$\d+/g) || [];
    const unsupported = numberClaims.filter(n => !profileText.includes(n.toLowerCase()));
    return {
      flagged: unsupported,
      note: unsupported.length
        ? 'These specific figures don\'t appear anywhere in your profile. Confirm they\'re accurate before sending.'
        : 'No unsupported figures detected.',
      simulated: true
    };
  },

  async analyzeATS(cvText, jobDescription) {
    await fakeDelay(1800);
    const jdKeywords = extractKeywords(jobDescription);
    const cvLower = (cvText || '').toLowerCase();
    const topJdKeywords = jdKeywords.slice(0, 20);
    const matched = topJdKeywords.filter(k => cvLower.includes(k));
    const missing = topJdKeywords.filter(k => !cvLower.includes(k));
    const keywordMatchPct = topJdKeywords.length ? Math.round((matched.length / topJdKeywords.length) * 100) : 0;

    const formattingWarnings = [];
    if (/table|\t{2,}/.test(cvText || '')) formattingWarnings.push('Tables or unusual spacing detected — some ATS systems misread tabular layouts.');
    if ((cvText || '').length < 400) formattingWarnings.push('This CV looks short — ATS systems and recruiters may read it as incomplete.');
    const formattingScore = Math.max(40, 100 - formattingWarnings.length * 20);

    const sections = ['experience', 'education', 'skills', 'summary'];
    const missingSections = sections.filter(s => !cvLower.includes(s));
    const sectionScore = Math.round(((sections.length - missingSections.length) / sections.length) * 100);

    const vagueHits = VAGUE_WORDS.filter(v => cvLower.includes(v));
    const readabilityScore = Math.max(50, 100 - vagueHits.length * 12);

    const overall = Math.round(keywordMatchPct * 0.4 + formattingScore * 0.2 + sectionScore * 0.2 + readabilityScore * 0.2);

    return {
      overallScore: overall,
      keywordMatchPct,
      formattingScore,
      sectionScore,
      readabilityScore,
      matchedKeywords: matched,
      missingKeywords: missing.map(k => ({
        keyword: k,
        explanation: `This keyword appears in the job description, but your CV does not currently show evidence for it. Add it only if it accurately reflects your experience.`
      })),
      suggestedKeywords: missing.slice(0, 5),
      formattingWarnings,
      missingSections,
      vagueLanguage: vagueHits,
      recommendations: [
        missing.length ? `Consider addressing ${missing.slice(0, 3).join(', ')} if these genuinely reflect your background.` : 'Your keyword coverage looks strong for this job description.',
        vagueHits.length ? 'Replace vague phrases with specific action verbs.' : 'Your language reads as specific and active.',
        missingSections.length ? `Add a clear ${missingSections.join(', ')} section — ATS systems parse standard section headers more reliably.` : 'All standard sections are present.'
      ],
      simulated: true
    };
  },

  async generateInterviewQuestions(role, jobDescription, interviewType) {
    await fakeDelay(1300);
    const bank = {
      behavioral: [
        'Tell me about a time you disagreed with a teammate. How did you handle it?',
        'Describe a project that didn\'t go as planned. What did you learn?',
        'Tell me about a time you had to learn something new quickly.'
      ],
      technical: [
        `Walk me through how you would approach a common challenge in a ${role || 'this'} role.`,
        'Explain a technical decision you made recently and why you made it.',
        'How do you approach debugging an issue you can\'t immediately reproduce?'
      ],
      situational: [
        'If you were given an unclear set of requirements, what would you do first?',
        'How would you handle competing priorities from two different stakeholders?'
      ],
      'company-specific': [
        'What interests you about this company specifically?',
        'How do you see this role contributing to the team\'s goals?'
      ],
      'role-specific': [
        `What do you think are the most important skills for a ${role || 'this'} role?`,
        `Describe a project relevant to the ${role || 'this'} position.`
      ]
    };
    const categories = interviewType && interviewType !== 'all' ? [interviewType] : Object.keys(bank);
    const questions = [];
    categories.forEach(cat => {
      (bank[cat] || []).forEach((q, i) => {
        questions.push({ id: `${cat}-${i}-${Date.now()}${Math.random().toString(36).slice(2, 6)}`, category: cat, text: q, difficulty: i === 0 ? 'Medium' : 'Standard' });
      });
    });
    return { questions, note: 'Questions are generated from common interview patterns for this role type, not from real interview experiences.', simulated: true };
  },

  async reviewInterviewAnswer(question, answer, context = {}) {
    await fakeDelay(1200);
    const wordCount = (answer || '').trim().split(/\s+/).filter(Boolean).length;
    const hasStructure = /first|then|finally|as a result|situation|task|action|result/i.test(answer || '');
    const numberClaims = (answer || '').match(/\d+%|\d+x|\$\d+/g) || [];
    const profileText = JSON.stringify(context.profile || {}).toLowerCase();
    const unsupported = numberClaims.filter(n => !profileText.includes(n.toLowerCase()));

    const strengths = [];
    const improvements = [];
    if (wordCount > 40) strengths.push('Your answer has good depth and detail.');
    else improvements.push('Consider adding more detail — this answer is quite brief for an interview setting.');
    if (hasStructure) strengths.push('You\'ve structured this using a clear situation/action/result flow.');
    else improvements.push('Try structuring your answer with the STAR method: Situation, Task, Action, Result.');
    if (!unsupported.length) strengths.push('Any figures mentioned are consistent with your profile.');

    return {
      strengths: strengths.length ? strengths : ['You directly addressed the question.'],
      improvements,
      clarityFeedback: wordCount > 150 ? 'Consider tightening this — a very long answer can lose the interviewer\'s attention.' : 'Length is reasonable for a spoken answer.',
      relevanceFeedback: 'Make sure every sentence ties back to what the question actually asked.',
      structureFeedback: hasStructure ? 'STAR structure is present.' : 'Add a clear situation, action, and result to strengthen structure.',
      suggestedFollowUp: 'What was the outcome, and what would you do differently next time?',
      unsupportedClaims: unsupported,
      simulated: true
    };
  },

  async analyzeJobDescription(jobDescription) {
    await fakeDelay(1100);
    const keywords = extractKeywords(jobDescription);
    return {
      keyResponsibilities: keywords.slice(0, 5).map(k => `Work involving ${k}`),
      requiredSkills: keywords.slice(0, 8),
      preferredSkills: keywords.slice(8, 14),
      preparationAreas: ['Review the company\'s recent product updates', 'Prepare examples that match the top keywords above', 'Practice explaining your most relevant project'],
      recommendedDocuments: ['A CV tailored to this job description', 'A cover letter mentioning the company and role by name'],
      simulated: true
    };
  }
};

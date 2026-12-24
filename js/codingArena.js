/**
 * GLITCH-RUNNER coding practice UI and local progress.
 * Premium problem payloads are intentionally absent from the browser bundle.
 */
class CodingArena {
  constructor() {
    this.selectedLanguage = 'javascript';
    this.selectedQuestion = null;
    this.page = 1;
    this.pageSize = 8;
    this.filteredCache = new Map();
    this.storageKey = 'GLITCH_CODING_ARENA_PROGRESS_V1';
    this.progress = this.loadProgress();
    this.bindEvents();
    this.renderLanguageCards();
    this.populateFilters();
    this.renderQuestionList();
    this.renderDashboard();
  }

  get languages() {
    return window.CODING_ARENA_LANGUAGES || [];
  }

  get questions() {
    return window.CODING_QUESTION_BANK || [];
  }

  loadProgress() {
    const empty = { attempts: 0, passedAttempts: 0, solved: [], recent: [], streak: 0, lastPracticeDate: null };
    try {
      const saved = localStorage.getItem(this.storageKey);
      if (!saved) return empty;
      const parsed = JSON.parse(saved);
      return {
        attempts: Number.isSafeInteger(parsed.attempts) && parsed.attempts >= 0 ? parsed.attempts : 0,
        passedAttempts: Number.isSafeInteger(parsed.passedAttempts) && parsed.passedAttempts >= 0 ? parsed.passedAttempts : 0,
        solved: Array.isArray(parsed.solved) ? parsed.solved.filter(id => typeof id === 'string') : [],
        recent: Array.isArray(parsed.recent) ? parsed.recent.filter(item => item && typeof item.id === 'string' && typeof item.at === 'string').slice(0, 30) : [],
        streak: Number.isSafeInteger(parsed.streak) && parsed.streak >= 0 ? parsed.streak : 0,
        lastPracticeDate: typeof parsed.lastPracticeDate === 'string' ? parsed.lastPracticeDate : null
      };
    } catch (error) {
      console.error('Unable to read coding arena progress.', error);
      return empty;
    }
  }

  saveProgress() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.progress));
    } catch (error) {
      console.error('Unable to save coding arena progress.', error);
      this.setCompanionMessage('Progress could not be saved on this device.');
      const results = document.getElementById('coding-test-results');
      if (results) results.textContent = 'Progress could not be saved. Check browser storage settings and try again.';
    }
  }

  bindEvents() {
    const search = document.getElementById('coding-search');
    if (!search) return;
    ['coding-search', 'coding-difficulty-filter', 'coding-topic-filter', 'coding-status-filter'].forEach(id => {
      const element = document.getElementById(id);
      if (element) element.addEventListener(id === 'coding-search' ? 'input' : 'change', () => {
        this.page = 1;
        this.renderQuestionList();
      });
    });
    const editor = document.getElementById('coding-editor');
    editor.addEventListener('keydown', event => {
      if (event.key === 'Tab') {
        event.preventDefault();
        const start = editor.selectionStart;
        const end = editor.selectionEnd;
        editor.setRangeText('  ', start, end, 'end');
        editor.dispatchEvent(new Event('input', { bubbles: true }));
      } else if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.shiftKey) {
        event.preventDefault();
        this.runSelected(false);
      } else if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && event.shiftKey) {
        event.preventDefault();
        this.runSelected(true);
      }
    });
    document.getElementById('coding-page-prev').addEventListener('click', () => {
      this.page = Math.max(1, this.page - 1);
      this.renderQuestionList();
    });
    document.getElementById('coding-page-next').addEventListener('click', () => {
      const count = this.getFilteredQuestions().length;
      this.page = Math.min(Math.max(1, Math.ceil(count / this.pageSize)), this.page + 1);
      this.renderQuestionList();
    });
    document.getElementById('coding-language-list').addEventListener('click', event => {
      const button = event.target.closest('[data-language-id]');
      if (!button) return;
      const language = this.languages.find(item => item.id === button.dataset.languageId);
      if (!language) return;
      if (language.premium || !this.isLanguageAccessible(language.id)) {
        this.showUpgrade(language);
        return;
      }
      this.selectedLanguage = language.id;
      this.page = 1;
      this.selectedQuestion = null;
      document.getElementById('coding-workspace').hidden = true;
      document.getElementById('coding-browser-content').hidden = false;
      document.getElementById('coding-upgrade-panel').hidden = true;
      this.renderLanguageCards();
      this.populateFilters();
      this.renderQuestionList();
      this.setCompanionMessage('Let’s solve this challenge!');
    });
    document.getElementById('coding-upgrade-close').addEventListener('click', () => {
      document.getElementById('coding-upgrade-panel').hidden = true;
      document.getElementById('coding-browser-content').hidden = false;
    });
    document.getElementById('coding-question-list').addEventListener('click', event => {
      const card = event.target.closest('[data-question-id]');
      if (card) this.openQuestion(card.dataset.questionId);
    });
    document.getElementById('coding-back-to-list').addEventListener('click', () => this.closeWorkspace());
    document.getElementById('coding-run').addEventListener('click', () => this.runSelected(false));
    document.getElementById('coding-submit').addEventListener('click', () => this.runSelected(true));
    document.getElementById('coding-preview-html').addEventListener('click', () => this.previewHtml());
    document.getElementById('coding-editor-fullscreen').addEventListener('click', () => this.toggleFullscreen());
    document.getElementById('companion-dismiss').addEventListener('click', () => {
      const companion = document.getElementById('coding-companion');
      const minimized = companion.classList.toggle('minimized');
      document.getElementById('companion-dismiss').textContent = minimized ? '+' : '−';
      document.getElementById('companion-dismiss').setAttribute('aria-label', minimized ? 'Restore coding companion' : 'Minimize coding companion');
    });
  }

  isLanguageAccessible(languageId) {
    return this.languages.some(language => language.id === languageId && !language.premium);
  }

  getAccessibleQuestions(languageId = this.selectedLanguage) {
    if (!this.isLanguageAccessible(languageId)) return [];
    return this.questions.filter(question => question.language === languageId && !question.premium);
  }

  renderLanguageCards() {
    const container = document.getElementById('coding-language-list');
    if (!container) return;
    container.innerHTML = this.languages.map(language => {
      const locked = language.premium;
      const solved = locked ? 0 : this.progress.solved.filter(id => id.startsWith(`${language.id}-`)).length;
      return `<button type="button" class="coding-language-card ${locked ? 'locked' : ''} ${language.id === this.selectedLanguage ? 'selected' : ''}" data-language-id="${language.id}" aria-label="${language.label}${locked ? ', Premium, locked' : ''}" ${locked ? 'aria-haspopup="dialog"' : ''}>
        <span class="coding-language-icon">${this.escapeHtml(language.icon)}</span><span class="coding-language-name">${this.escapeHtml(language.label)}</span>
        ${locked ? '<span class="coding-premium-badge">🔒 PREMIUM</span>' : `<span class="coding-language-solved">${solved} solved</span>`}
      </button>`;
    }).join('');
  }

  showUpgrade(language) {
    const panel = document.getElementById('coding-upgrade-panel');
    document.getElementById('coding-upgrade-title').textContent = `Unlock ${language.label}`;
    document.getElementById('coding-upgrade-copy').textContent = 'Premium access needs account verification, which is not connected in this static build. The new arena ships no premium challenge payloads; legacy world curriculum data is still included with the app.';
    panel.hidden = false;
    document.getElementById('coding-browser-content').hidden = true;
    document.getElementById('coding-workspace').hidden = true;
    this.setCompanionMessage('Premium language locked. Your free practice is ready!');
  }

  populateFilters() {
    const questions = this.getAccessibleQuestions();
    const difficulties = [...new Set(questions.map(question => question.difficulty))];
    const topics = [...new Set(questions.map(question => question.topic))].sort();
    const difficulty = document.getElementById('coding-difficulty-filter');
    const topic = document.getElementById('coding-topic-filter');
    difficulty.innerHTML = '<option value="">All difficulties</option>' + difficulties.map(value => `<option value="${this.escapeHtml(value)}">${this.escapeHtml(value)}</option>`).join('');
    topic.innerHTML = '<option value="">All topics</option>' + topics.map(value => `<option value="${this.escapeHtml(value)}">${this.escapeHtml(value)}</option>`).join('');
  }

  getFilteredQuestions() {
    const query = document.getElementById('coding-search').value.trim().toLowerCase();
    const difficulty = document.getElementById('coding-difficulty-filter').value;
    const topic = document.getElementById('coding-topic-filter').value;
    const status = document.getElementById('coding-status-filter').value;
    const cacheKey = JSON.stringify([this.selectedLanguage, query, difficulty, topic, status, this.progress.solved.length]);
    if (this.filteredCache.has(cacheKey)) return this.filteredCache.get(cacheKey);
    const filtered = this.getAccessibleQuestions().filter(question => {
      const matchesSearch = !query || question.title.toLowerCase().includes(query) || question.id.toLowerCase().includes(query);
      const matchesDifficulty = !difficulty || question.difficulty === difficulty;
      const matchesTopic = !topic || question.topic === topic;
      const solved = this.progress.solved.includes(question.id);
      const matchesStatus = status === 'all' || (status === 'solved' ? solved : !solved);
      return matchesSearch && matchesDifficulty && matchesTopic && matchesStatus;
    });
    this.filteredCache.set(cacheKey, filtered);
    if (this.filteredCache.size > 50) this.filteredCache.clear();
    return filtered;
  }

  renderQuestionList() {
    const list = document.getElementById('coding-question-list');
    if (!list) return;
    const questions = this.getFilteredQuestions();
    const pageCount = Math.max(1, Math.ceil(questions.length / this.pageSize));
    this.page = Math.min(this.page, pageCount);
    const visible = questions.slice((this.page - 1) * this.pageSize, this.page * this.pageSize);
    document.getElementById('coding-library-count').textContent = `${this.getAccessibleQuestions().length} original problems`;
    if (!visible.length) {
      list.innerHTML = '<div class="coding-empty-state"><strong>No problems match these filters.</strong><span>Try another search or clear a filter.</span></div>';
    } else {
      list.innerHTML = visible.map(question => `<button type="button" class="coding-question-card" data-question-id="${question.id}">
        <span class="coding-question-card-main"><strong>${this.escapeHtml(question.title)}</strong><small>${this.escapeHtml(question.id)} · ${this.escapeHtml(question.topic)}</small></span>
        <span class="coding-question-card-meta"><span class="coding-difficulty-badge difficulty-${this.classToken(question.difficulty)}">${this.escapeHtml(question.difficulty)}</span>${this.progress.solved.includes(question.id) ? '<span class="coding-solved-mark" aria-label="Solved">✓ Solved</span>' : '<span>Practice →</span>'}</span>
      </button>`).join('');
    }
    document.getElementById('coding-page-status').textContent = `${questions.length ? (this.page - 1) * this.pageSize + 1 : 0}–${Math.min(this.page * this.pageSize, questions.length)} of ${questions.length}`;
    document.getElementById('coding-page-prev').disabled = this.page <= 1;
    document.getElementById('coding-page-next').disabled = this.page >= pageCount;
  }

  openQuestion(questionId) {
    const question = this.getAccessibleQuestions().find(item => item.id === questionId);
    if (!question) {
      this.setCompanionMessage('That challenge is not available for this language.');
      return false;
    }
    this.selectedQuestion = question;
    document.getElementById('coding-browser-content').hidden = true;
    document.getElementById('coding-upgrade-panel').hidden = true;
    document.getElementById('coding-workspace').hidden = false;
    document.getElementById('coding-problem-id').textContent = question.id;
    document.getElementById('coding-problem-title').textContent = question.title;
    document.getElementById('coding-problem-difficulty').textContent = question.difficulty;
    document.getElementById('coding-problem-difficulty').className = `coding-difficulty-badge difficulty-${this.classToken(question.difficulty)}`;
    document.getElementById('coding-workspace-language').textContent = question.languageLabel;
    document.getElementById('coding-editor-language').textContent = question.languageLabel;
    document.getElementById('coding-problem-statement').textContent = question.statement;
    document.getElementById('coding-problem-input').textContent = question.inputFormat;
    document.getElementById('coding-problem-output').textContent = question.outputFormat;
    document.getElementById('coding-problem-constraints').innerHTML = question.constraints.map(item => `<li>${this.escapeHtml(item)}</li>`).join('');
    document.getElementById('coding-problem-examples').innerHTML = question.examples.map((example, index) => `<div class="coding-example">
      <strong>Example ${index + 1}</strong><p><b>Input:</b> <code>${this.escapeHtml(example.input)}</code></p>
      <p><b>Output:</b> <code>${this.escapeHtml(example.output)}</code></p><p>${this.escapeHtml(example.explanation)}</p>
    </div>`).join('');
    document.getElementById('coding-problem-explanation').textContent = question.explanation;
    document.getElementById('coding-problem-attribution').textContent = question.attribution;
    const editor = document.getElementById('coding-editor');
    editor.value = question.starterCode;
    const isJavaScript = question.language === 'javascript';
    const isHtml = question.language === 'html';
    document.getElementById('coding-run').hidden = !isJavaScript && !isHtml;
    document.getElementById('coding-submit').hidden = !isJavaScript && !isHtml;
    document.getElementById('coding-preview-html').hidden = !isHtml;
    document.getElementById('coding-html-preview-wrap').hidden = true;
    document.getElementById('coding-test-results').innerHTML = isJavaScript || isHtml
      ? '<p>Run the public checks when your solution is ready.</p>'
      : '<p class="coding-provider-notice">Execution is unavailable for this language: no Judge0 or other compiler provider is configured. Your code is not being run or marked passed.</p>';
    this.setCompanionMessage('Let’s solve this challenge!');
    return true;
  }

  closeWorkspace() {
    document.getElementById('coding-workspace').hidden = true;
    document.getElementById('coding-browser-content').hidden = false;
    document.getElementById('coding-html-preview-wrap').hidden = true;
    this.selectedQuestion = null;
    this.renderQuestionList();
    this.setCompanionMessage('Ready to code?');
  }

  async runSelected(submit) {
    const question = this.selectedQuestion;
    if (!question || !this.isLanguageAccessible(question.language) || !this.getAccessibleQuestions(question.language).some(item => item.id === question.id)) {
      this.showError('This question is not available for the selected language.');
      return;
    }
    if (question.language !== 'javascript' && question.language !== 'html') {
      this.showError('No configured execution provider is available for this language.');
      return;
    }
    const run = document.getElementById('coding-run');
    const submitButton = document.getElementById('coding-submit');
    run.disabled = true;
    submitButton.disabled = true;
    document.getElementById('coding-test-results').innerHTML = '<p class="coding-loading"><span></span> Running public checks…</p>';
    this.setCompanionMessage('Thinking through the test cases…');
    try {
      const code = document.getElementById('coding-editor').value;
      const outcome = question.language === 'javascript'
        ? await window.JsSandbox.runTests(code, question.testCases, question.entryFunction, 2500)
        : this.runHtmlChecks(code, question);
      this.renderOutcome(outcome);
      this.recordAttempt(question, outcome.allPassed);
      if (outcome.allPassed) {
        if (submit) {
          if (!this.progress.solved.includes(question.id)) this.progress.solved.push(question.id);
          this.saveProgress();
          this.filteredCache.clear();
          this.renderDashboard();
          this.renderLanguageCards();
          this.renderQuestionList();
          this.setCompanionMessage('Great work! Tests passed.');
        } else {
          this.setCompanionMessage('Great work! Public tests passed.');
        }
      } else {
        this.setCompanionMessage('Don’t give up. Debug and try again!');
      }
    } catch (error) {
      console.error('Coding arena execution failed.', error);
      this.showError(`Execution failed: ${error.message || 'unknown error'}`);
      this.recordAttempt(question, false);
    } finally {
      run.disabled = false;
      submitButton.disabled = false;
    }
  }

  runHtmlChecks(source, question) {
    const parser = new DOMParser();
    const documentNode = parser.parseFromString(source, 'text/html');
    const parseFailure = documentNode.querySelector('parsererror');
    const results = question.testCases.map((test, index) => {
      const failures = [];
      test.checks.forEach(check => {
        const count = documentNode.querySelectorAll(check.selector).length;
        if (count < check.count) failures.push(`${check.selector}: expected at least ${check.count}, found ${count}`);
      });
      (test.rules || []).forEach(rule => {
        if (rule === 'doctype' && (!documentNode.doctype || documentNode.doctype.name.toLowerCase() !== 'html')) {
          failures.push('An HTML5 doctype is required');
        } else if (rule === 'uniqueIds') {
          const ids = [...documentNode.querySelectorAll('[id]')].map(element => element.id);
          if (new Set(ids).size !== ids.length) failures.push('Document ids must be unique');
        } else if (rule === 'fragmentTargets') {
          [...documentNode.querySelectorAll('a[href^="#"]')].forEach(anchor => {
            const id = anchor.getAttribute('href').slice(1);
            if (!id || !documentNode.getElementById(id)) failures.push(`Broken fragment link: ${anchor.getAttribute('href')}`);
          });
        } else if (rule === 'labels') {
          [...documentNode.querySelectorAll('label[for]')].forEach(label => {
            if (!documentNode.getElementById(label.htmlFor)) failures.push(`Unmatched label: ${label.htmlFor}`);
          });
        }
      });
      return {
        caseNumber: index + 1,
        description: test.description,
        input: '[HTML document]',
        expected: 'All structural checks pass',
        actual: parseFailure ? 'Invalid HTML document' : (failures.length ? failures.join('; ') : 'All structural checks pass'),
        passed: !parseFailure && failures.length === 0,
        hidden: false,
        durationMs: '—',
        error: null
      };
    });
    return { allPassed: results.every(result => result.passed), compilationError: null, results };
  }

  renderOutcome(outcome) {
    const container = document.getElementById('coding-test-results');
    container.classList.remove('has-error');
    const passed = outcome.results.filter(result => result.passed).length;
    const summary = document.createElement('div');
    summary.className = `coding-result-summary ${outcome.allPassed ? 'passed' : 'failed'}`;
    summary.textContent = outcome.compilationError
      ? `Execution error: ${outcome.compilationError}`
      : `${passed} / ${outcome.results.length} public checks passed`;
    container.replaceChildren(summary);
    outcome.results.forEach(result => {
      const row = document.createElement('div');
      row.className = `coding-result-row ${result.passed ? 'passed' : 'failed'}`;
      const title = document.createElement('strong');
      title.textContent = `${result.passed ? '✓' : '✕'} ${result.description}`;
      const detail = document.createElement('span');
      detail.textContent = result.error || (result.passed ? 'Passed' : `Expected ${JSON.stringify(result.expected)}; received ${JSON.stringify(result.actual)}`);
      row.append(title, detail);
      container.appendChild(row);
    });
    if (outcome.compilationError) {
      const message = document.createElement('p');
      message.className = 'coding-provider-notice';
      message.textContent = outcome.compilationError;
      container.appendChild(message);
    }
  }

  recordAttempt(question, passed) {
    this.progress.attempts += 1;
    if (passed) this.progress.passedAttempts += 1;
    const date = this.localDate();
    if (this.progress.lastPracticeDate !== date) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayString = this.localDate(yesterday);
      this.progress.streak = this.progress.lastPracticeDate === yesterdayString ? this.progress.streak + 1 : 1;
      this.progress.lastPracticeDate = date;
    }
    this.progress.recent.unshift({ id: question.id, language: question.language, at: new Date().toISOString(), passed });
    this.progress.recent = this.progress.recent.slice(0, 30);
    this.saveProgress();
    this.filteredCache.clear();
    this.renderDashboard();
  }

  localDate(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }

  renderDashboard() {
    const solved = new Set(this.progress.solved);
    document.getElementById('coding-stat-solved').textContent = String(solved.size);
    document.getElementById('coding-stat-attempts').textContent = String(this.progress.attempts);
    document.getElementById('coding-stat-accuracy').textContent = this.progress.attempts
      ? `${Math.round(this.progress.passedAttempts / this.progress.attempts * 100)}%`
      : '—';
    document.getElementById('coding-stat-streak').textContent = `${this.progress.streak} ${this.progress.streak === 1 ? 'day' : 'days'}`;
    const freeLanguages = this.languages.filter(language => !language.premium);
    document.getElementById('coding-language-progress').innerHTML = freeLanguages.map(language => {
      const solvedCount = this.getAccessibleQuestions(language.id).filter(question => solved.has(question.id)).length;
      const total = this.getAccessibleQuestions(language.id).length;
      return this.progressRow(language.label, solvedCount, total);
    }).join('');
    const allQuestions = freeLanguages.flatMap(language => this.getAccessibleQuestions(language.id));
    const difficulties = ['Beginner', 'Foundation', 'Intermediate', 'Advanced', 'Expert'];
    document.getElementById('coding-difficulty-progress').innerHTML = difficulties.map(difficulty => {
      const group = allQuestions.filter(question => question.difficulty === difficulty);
      const complete = group.filter(question => solved.has(question.id)).length;
      return group.length ? this.progressRow(difficulty, complete, group.length) : '';
    }).join('') || '<p class="coding-muted">No problems in this difficulty yet.</p>';
    const recent = document.getElementById('coding-recent-list');
    if (!this.progress.recent.length) {
      recent.innerHTML = '<p class="coding-muted">Your recent challenges will appear here after your first attempt.</p>';
    } else {
      recent.innerHTML = this.progress.recent.slice(0, 4).map(entry => {
        const question = this.questions.find(item => item.id === entry.id);
        if (!question) return '';
        return `<button type="button" class="coding-recent-item" data-question-id="${question.id}" data-language-id="${question.language}">
          <span><strong>${this.escapeHtml(question.title)}</strong><small>${this.escapeHtml(question.languageLabel)} · ${this.escapeHtml(new Date(entry.at).toLocaleDateString())}</small></span>
          <b class="${entry.passed ? 'recent-pass' : 'recent-fail'}">${entry.passed ? 'PASSED' : 'RETRY'}</b>
        </button>`;
      }).join('');
      recent.querySelectorAll('[data-question-id]').forEach(button => button.addEventListener('click', () => {
        this.selectedLanguage = button.dataset.languageId;
        this.renderLanguageCards();
        this.populateFilters();
        document.getElementById('coding-upgrade-panel').hidden = true;
        document.getElementById('coding-browser-content').hidden = true;
        this.openQuestion(button.dataset.questionId);
      }));
    }
  }

  progressRow(label, complete, total) {
    const percentage = total ? Math.round(complete / total * 100) : 0;
    return `<div class="coding-progress-row"><div><span>${this.escapeHtml(label)}</span><small>${complete}/${total}</small></div><span class="coding-progress-track"><i style="width:${percentage}%"></i></span></div>`;
  }

  previewHtml() {
    if (!this.selectedQuestion || this.selectedQuestion.language !== 'html') return;
    const frame = document.getElementById('coding-html-preview');
    const policy = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; media-src data: blob:; style-src 'unsafe-inline'; form-action 'none'; navigate-to 'none'">`;
    let source = document.getElementById('coding-editor').value.trimStart();
    if (!/^<!doctype\s+html/i.test(source)) source = `<!doctype html>\n${source}`;
    if (/<head(?:\s[^>]*)?>/i.test(source)) {
      source = source.replace(/<head(?:\s[^>]*)?>/i, match => `${match}${policy}`);
    } else {
      source = source.replace(/<!doctype\s+html\s*>/i, match => `${match}<head>${policy}</head>`);
    }
    frame.srcdoc = source;
    document.getElementById('coding-html-preview-wrap').hidden = false;
  }

  toggleFullscreen() {
    const pane = document.querySelector('.coding-editor-pane');
    if (!document.fullscreenElement && pane.requestFullscreen) {
      pane.requestFullscreen().catch(error => {
        console.error('Could not enter fullscreen editor.', error);
        this.showError('Fullscreen is not available in this browser.');
      });
    } else if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen();
    }
  }

  showError(message) {
    const results = document.getElementById('coding-test-results');
    results.textContent = message;
    results.classList.add('has-error');
    this.setCompanionMessage('Something went wrong. Check the message and try again.');
  }

  setCompanionMessage(message) {
    const element = document.getElementById('companion-message');
    if (element) element.textContent = message;
    const companion = document.getElementById('coding-companion');
    if (companion) {
      companion.classList.remove('thinking', 'happy', 'encouraging');
      if (/Thinking/.test(message)) companion.classList.add('thinking');
      else if (/Great work/.test(message)) companion.classList.add('happy');
      else if (/Don’t give up|went wrong/.test(message)) companion.classList.add('encouraging');
    }
  }

  classToken(value) {
    return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}


class PracticeManager {
  constructor() {
    this.questions = [];
    this.mappingErrors = [];
    this.pageSize = 20;
    this.offset = 0;
    this.selectedQuestion = null;
    this.selectedOption = null;
    this.initialized = false;
    this.landingEventsBound = false;
  }

  initialize() {
    if (this.initialized) return;
    const required = [
      'practice-language', 'practice-topic', 'practice-difficulty', 'practice-mode',
      'practice-category', 'practice-question-list', 'practice-load-more', 'practice-current-question'
    ];
    if (required.some(id => !document.getElementById(id))) return;
    this.questions = this.buildQuestionBank();
    this.bindEvents();
    this.renderLanguages();
    this.renderTopics();
    this.initialized = true;
  }

  openLanding() {
    this.initialize();
    const landing = document.getElementById('practice-landing');
    const mcqView = document.getElementById('practice-mcq-view');
    const codingView = document.getElementById('practice-coding-view');
    if (landing) landing.classList.remove('dsa-hidden');
    if (mcqView) mcqView.classList.add('dsa-hidden');
    if (codingView) codingView.classList.add('dsa-hidden');
    const count = document.getElementById('practice-mcq-count');
    if (count) count.textContent = `${this.questions.length} preserved question screens`;
    this.bindLandingEvents();
  }

  bindLandingEvents() {
    if (this.landingEventsBound) return;
    this.landingEventsBound = true;
    document.getElementById('practice-open-mcq')?.addEventListener('click', () => {
      document.getElementById('practice-landing')?.classList.add('dsa-hidden');
      document.getElementById('practice-mcq-view')?.classList.remove('dsa-hidden');
      this.open();
    });
    document.getElementById('practice-back-modes')?.addEventListener('click', () => this.openLanding());
    document.getElementById('practice-open-coding')?.addEventListener('click', () => {
      document.getElementById('practice-landing')?.classList.add('dsa-hidden');
      document.getElementById('practice-coding-view')?.classList.remove('dsa-hidden');
      window.CodingPractice?.open();
    });
    document.getElementById('coding-back-modes')?.addEventListener('click', () => this.openLanding());
  }

  open() {
    this.initialize();
    if (!this.initialized) return;
    this.renderLanguages();
    this.renderTopics();
    this.renderQuestionList(true);
    this.renderCounts();
  }

  buildQuestionBank() {
    const questions = [];
    this.mappingErrors = [];
    (window.WORLDS_CONFIG || []).forEach(world => {
      const entries = (window.CURRICULUM_DATA || {})[world.id] || [];
      entries.forEach((entry, entryIndex) => {
        const levelNumber = entryIndex + 1;
        const legacyLevelId = `${world.id}_lvl_${levelNumber}`;
        const areaIndex = Math.min(Math.floor(entryIndex / 8), world.areas.length - 1);
        const area = world.areas[areaIndex] || { id: 'legacy', name: 'Legacy curriculum' };
        const options = entry.options || entry.opts;
        const phaseList = entry.bossData && Array.isArray(entry.bossData.phases)
          ? entry.bossData.phases : entry.phases;
        const isBoss = entry.isBoss === true || Array.isArray(phaseList);

        if (isBoss && Array.isArray(phaseList)) {
          phaseList.forEach((phase, phaseIndex) => {
            const phaseOptions = phase.options || phase.opts;
            const correctAnswer = phase.correctAnswer !== undefined ? phase.correctAnswer : phase.a;
            if (!this.isValidQuestion(phaseOptions, correctAnswer)) {
              this.mappingErrors.push(`${world.id}:${legacyLevelId}:phase:${phaseIndex + 1}`);
              return;
            }
            questions.push(this.normalizeQuestion({
              id: `${legacyLevelId}:phase:${phaseIndex + 1}`,
              legacyLevelId,
              world,
              area,
              levelNumber,
              title: `${entry.name || entry.t || entry.title || 'Boss'} · Phase ${phaseIndex + 1}`,
              prompt: phase.prompt || phase.q || phase.question,
              options: phaseOptions,
              correctAnswer,
              hint: phase.hint || entry.hint || entry.h,
              explanation: phase.explanation || entry.explanation || entry.concept || entry.c,
              isBossPhase: true,
              category: 'boss',
              sourceEntry: entry,
              sourceRecord: phase
            }));
          });
          return;
        }

        if (entry.codeBlocks || entry.mode === 'builder' || entry.m === 'builder') return;
        const correctAnswer = entry.correctAnswer !== undefined ? entry.correctAnswer : entry.a;
        if (!this.isValidQuestion(options, correctAnswer)) {
          this.mappingErrors.push(`${world.id}:${legacyLevelId}`);
          return;
        }
        questions.push(this.normalizeQuestion({
          id: legacyLevelId,
          legacyLevelId,
          world,
          area,
          levelNumber,
          title: entry.title || entry.t || `Mission ${levelNumber}`,
          prompt: entry.prompt || entry.q || entry.question,
          options,
          correctAnswer,
          hint: entry.hint || entry.h,
          explanation: entry.explanation || entry.concept || entry.c,
          isBossPhase: false,
          category: entry.mode || entry.m || 'question',
          sourceEntry: entry,
          sourceRecord: entry
        }));
      });
    });
    return questions;
  }

  isValidQuestion(options, correctAnswer) {
    return Array.isArray(options) && options.length >= 2 &&
      Number.isInteger(correctAnswer) && correctAnswer >= 0 && correctAnswer < options.length;
  }

  normalizeQuestion(question) {
    const difficulty = question.isBossPhase
      ? 'expert'
      : (question.levelNumber <= 16 ? 'beginner'
        : (question.levelNumber <= 32 ? 'intermediate'
          : (question.levelNumber <= 40 ? 'advanced' : 'expert')));
    return {
      ...question,
      prompt: String(question.prompt || question.title),
      options: question.options.map(option => String(option)),
      hint: String(question.hint || ''),
      explanation: String(question.explanation || ''),
      difficulty,
      category: String(question.category || 'question'),
      sourceEntry: question.sourceEntry,
      sourceRecord: question.sourceRecord,
      topicId: `${question.world.id}:${question.area.id}`,
      topicTitle: question.area.name
    };
  }

  bindEvents() {
    ['practice-language', 'practice-topic', 'practice-category', 'practice-difficulty', 'practice-mode'].forEach(id => {
      const select = document.getElementById(id);
      select.addEventListener('change', () => {
        if (id === 'practice-language') this.renderTopics();
        else if (id === 'practice-topic') this.renderCategories();
        this.selectedQuestion = null;
        this.selectedOption = null;
        this.renderQuestionList(true);
        this.renderCurrentQuestion();
        this.renderCounts();
      });
    });
    document.getElementById('practice-load-more').addEventListener('click', () => this.renderQuestionList(false));
    document.getElementById('practice-random').addEventListener('click', () => this.openRandomQuestion());
    document.getElementById('practice-current-question').addEventListener('click', event => {
      const option = event.target.closest('[data-practice-option]');
      if (option) {
        this.selectedOption = Number(option.dataset.practiceOption);
        document.querySelectorAll('[data-practice-option]').forEach(item => {
          item.classList.toggle('selected', item === option);
        });
        return;
      }
      if (event.target.closest('[data-practice-submit]')) this.submitAnswer();
      if (event.target.closest('[data-practice-review]')) this.startRevisionPractice();
    });
  }

  renderLanguages() {
    const select = document.getElementById('practice-language');
    const current = select.value || 'all';
    select.innerHTML = '<option value="all">All languages</option>' +
      (window.WORLDS_CONFIG || []).map(world => {
        return `<option value="${this.escapeHtml(world.id)}">${this.escapeHtml(world.name)}</option>`;
      }).join('');
    select.value = (window.WORLDS_CONFIG || []).some(world => world.id === current) ? current : 'all';
  }

  renderTopics() {
    const languageId = document.getElementById('practice-language').value;
    const select = document.getElementById('practice-topic');
    const topics = [];
    (window.WORLDS_CONFIG || []).filter(world =>
      languageId === 'all' || world.id === languageId
    ).forEach(world => {
      world.areas.forEach(area => topics.push({
        id: `${world.id}:${area.id}`,
        title: `${world.name} · ${area.name}`
      }));
    });
    select.innerHTML = '<option value="all">All topics</option>' + topics.map(topic =>
      `<option value="${this.escapeHtml(topic.id)}">${this.escapeHtml(topic.title)}</option>`
    ).join('');
    this.renderCategories();
  }

  renderCategories() {
    const select = document.getElementById('practice-category');
    if (!select) return;
    const languageId = document.getElementById('practice-language').value;
    const topicId = document.getElementById('practice-topic').value;
    const categories = [...new Set(this.questions
      .filter(question => (languageId === 'all' || question.world.id === languageId) &&
        (topicId === 'all' || question.topicId === topicId))
      .map(question => question.category))].sort();
    const current = select.value;
    select.innerHTML = '<option value="all">All question types</option>' + categories.map(category =>
      `<option value="${this.escapeHtml(category)}">${this.escapeHtml(category)}</option>`
    ).join('');
    select.value = categories.includes(current) ? current : 'all';
  }

  getQuestionProgress(question) {
    const stored = window.GameState.data.practiceProgress.questions[question.id];
    if (stored) return stored;
    const world = window.GameState.data.worlds[question.world.id];
    const legacyCompleted = world && Number(world.completedLevels[question.legacyLevelId]) > 0;
    return legacyCompleted
      ? { attempts: 0, correctAttempts: 0, lastCorrect: true, legacyCompleted: true }
      : { attempts: 0, correctAttempts: 0, lastCorrect: null, legacyCompleted: false };
  }

  getFilteredQuestions() {
    const languageId = document.getElementById('practice-language').value;
    const topicId = document.getElementById('practice-topic').value;
    const difficulty = document.getElementById('practice-difficulty').value;
    const category = document.getElementById('practice-category')?.value || 'all';
    const mode = document.getElementById('practice-mode').value;
    return this.questions.filter(question => {
      if (languageId !== 'all' && question.world.id !== languageId) return false;
      if (topicId !== 'all' && question.topicId !== topicId) return false;
      if (category !== 'all' && question.category !== category) return false;
      if (difficulty !== 'all' && question.difficulty !== difficulty) return false;
      const progress = this.getQuestionProgress(question);
      if (mode === 'unanswered') return progress.attempts === 0 && !progress.legacyCompleted;
      if (mode === 'incorrect') return progress.attempts > 0 && progress.lastCorrect === false;
      if (mode === 'revision') return progress.attempts > 0 || progress.legacyCompleted;
      return true;
    });
  }

  renderQuestionList(reset) {
    const list = document.getElementById('practice-question-list');
    const loadMore = document.getElementById('practice-load-more');
    if (!list || !loadMore) return;
    const filtered = this.getFilteredQuestions();
    if (reset) {
      this.offset = 0;
      list.innerHTML = '';
    }
    const page = filtered.slice(this.offset, this.offset + this.pageSize);
    const rows = page.map(question => {
      const progress = this.getQuestionProgress(question);
      const status = progress.lastCorrect === true || progress.legacyCompleted
        ? 'REVIEW' : (progress.lastCorrect === false ? 'INCORRECT' : 'UNANSWERED');
      return `<button type="button" class="practice-question-card" data-practice-question="${this.escapeHtml(question.id)}">
        <span>${this.escapeHtml(question.world.icon)} ${this.escapeHtml(question.world.name)} · ${this.escapeHtml(question.topicTitle)}</span>
        <strong>${this.escapeHtml(question.title)}</strong>
        <small>${this.escapeHtml(question.difficulty.toUpperCase())} · ${status}</small>
      </button>`;
    }).join('');
    if (reset) list.innerHTML = rows;
    else list.insertAdjacentHTML('beforeend', rows);
    this.offset += page.length;
    loadMore.hidden = this.offset >= filtered.length;
    const count = document.getElementById('practice-visible-count');
    if (count) count.textContent = `${Math.min(this.offset, filtered.length)} of ${filtered.length}`;
    list.querySelectorAll('[data-practice-question]').forEach(button => {
      button.addEventListener('click', () => this.openQuestion(button.dataset.practiceQuestion));
    });
  }

  openQuestion(questionId) {
    this.selectedQuestion = this.questions.find(question => question.id === questionId) || null;
    this.selectedOption = null;
    this.renderCurrentQuestion();
  }

  openRandomQuestion() {
    const candidates = this.getFilteredQuestions();
    if (!candidates.length) return;
    const question = candidates[Math.floor(Math.random() * candidates.length)];
    this.openQuestion(question.id);
  }

  renderCurrentQuestion() {
    const mount = document.getElementById('practice-current-question');
    if (!mount) return;
    if (!this.selectedQuestion) {
      mount.innerHTML = '<p class="practice-empty">Select a question or start random practice.</p>';
      return;
    }

    const question = this.selectedQuestion;
    const progress = this.getQuestionProgress(question);
    const isRevision = document.getElementById('practice-mode').value === 'revision';
    if (isRevision) {
      mount.innerHTML = `
        <p class="practice-question-meta">${this.escapeHtml(question.world.name)} · ${this.escapeHtml(question.topicTitle)} · ${this.escapeHtml(question.difficulty)}</p>
        <h2>${this.escapeHtml(question.title)}</h2>
        <p class="practice-prompt">${this.escapeHtml(question.prompt)}</p>
        <div class="practice-answer-review"><strong>Correct answer:</strong> ${this.escapeHtml(question.options[question.correctAnswer])}</div>
        <p class="practice-explanation">${this.escapeHtml(question.explanation)}</p>
        <button type="button" class="btn-cyber-primary" data-practice-review>Practice this question</button>`;
      return;
    }

    mount.innerHTML = `
      <p class="practice-question-meta">${this.escapeHtml(question.world.name)} · ${this.escapeHtml(question.topicTitle)} · ${this.escapeHtml(question.difficulty)}</p>
      <h2>${this.escapeHtml(question.title)}</h2>
      <p class="practice-prompt">${this.escapeHtml(question.prompt)}</p>
      <div class="practice-options">${question.options.map((option, index) =>
        `<button type="button" class="practice-option" data-practice-option="${index}" aria-pressed="false">${this.escapeHtml(option)}</button>`
      ).join('')}</div>
      <p class="practice-hint">${question.hint ? `Hint: ${this.escapeHtml(question.hint)}` : ''}</p>
      <button type="button" class="btn-cyber-primary" data-practice-submit>SUBMIT ANSWER</button>
      <p class="practice-attempt-count">Saved attempts: ${progress.attempts}${progress.legacyCompleted ? ' · Legacy level completed' : ''}</p>
      <div class="practice-feedback" id="practice-feedback" aria-live="polite"></div>`;
  }

  submitAnswer() {
    if (!this.selectedQuestion || !Number.isInteger(this.selectedOption)) return;
    const isCorrect = this.selectedOption === this.selectedQuestion.correctAnswer;
    const saved = window.GameState.recordPracticeAnswer(this.selectedQuestion.id, isCorrect);
    const feedback = document.getElementById('practice-feedback');
    if (!saved.success) {
      if (feedback) feedback.textContent = 'Could not save this practice attempt. Please try again.';
      return;
    }
    if (feedback) {
      feedback.innerHTML = `<strong>${isCorrect ? 'Correct!' : 'Not quite.'}</strong><p>${this.escapeHtml(this.selectedQuestion.explanation)}</p>`;
    }
    const attemptCount = document.querySelector('.practice-attempt-count');
    if (attemptCount) {
      attemptCount.textContent = `Saved attempts: ${saved.progress.attempts}`;
    }
    this.renderQuestionList(true);
    this.renderCounts();
  }

  startRevisionPractice() {
    const mode = document.getElementById('practice-mode');
    mode.value = 'all';
    this.renderQuestionList(true);
    this.renderCurrentQuestion();
  }

  renderCounts() {
    const count = document.getElementById('practice-bank-count');
    if (count) {
      count.textContent = this.mappingErrors.length
        ? `${this.questions.length} mapped · ${this.mappingErrors.length} source records need review`
        : `${this.questions.length} preserved question screens`;
    }
  }

  escapeHtml(value) {
    return String(value || '').replace(/[&<>"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);
  }
}

window.Practice = new PracticeManager();

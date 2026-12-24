class CodingPracticeManager {
  constructor() {
    this.initialized = false;
    this.history = new Set();
    this.sessionHistory = [];
    this.historyIndex = -1;
    this.questionCache = new Map();
    this.historyStorageError = null;
    this.historyRestored = false;
    this.questionLoadId = 0;
    this.editor = null;
    this.currentQuestion = null;
    try {
      const savedHistory = window.sessionStorage?.getItem('GLITCH_RUNNER_CODING_PRACTICE_HISTORY_V2');
      if (savedHistory) {
        const parsed = JSON.parse(savedHistory);
        if (parsed && Array.isArray(parsed.history)) {
          this.sessionHistory = parsed.history.filter(item =>
            item && typeof item.language === 'string' &&
            typeof item.level === 'string' && typeof item.topic === 'string' &&
            typeof item.id === 'string'
          );
          this.sessionHistory.forEach(item => {
            this.history.add(`${item.language}:${item.id}`);
            if (item.questionSnapshot && item.questionSnapshot.id === item.id) {
              this.questionCache.set(
                this.getProgressKey(item.language, item.id),
                item.questionSnapshot
              );
            }
          });
          this.historyIndex = Number.isInteger(parsed.currentIndex)
            ? Math.min(parsed.currentIndex, this.sessionHistory.length - 1) : -1;
        } else if (Array.isArray(parsed)) {
          parsed.filter(questionId => typeof questionId === 'string')
            .forEach(questionId => this.history.add(questionId));
        } else {
          this.historyStorageError = 'invalid-history-format';
        }
      }
    } catch (error) {
      this.historyStorageError = error.message || 'storage-unavailable';
    }
  }

  async open() {
    if (!this.initialized) this.initialize();
    this.render();
    if (!this.historyRestored) {
      this.historyRestored = true;
      try {
        const restored = await this.restoreCurrentQuestion();
        if (!restored) await this.nextQuestion();
      } catch (error) {
        const status = document.getElementById('coding-provider-status');
        if (status) status.textContent = `Question history could not be restored: ${error.message || 'unknown error'}`;
        this.renderQuestionUnavailable();
      }
    }
    if (this.historyStorageError) {
      const status = document.getElementById('coding-provider-status');
      if (status) status.textContent = `Question history could not be loaded (${this.historyStorageError}); repeated references may appear.`;
    }
  }

  initialize() {
    const root = document.getElementById('coding-practice-root');
    if (!root) return;
    root.innerHTML = `
      <div class="coding-practice-heading">
        <p class="learning-eyebrow">CODING PRACTICE</p>
        <h1>Coding Practice</h1>
        <p id="coding-provider-status">Choose a language, difficulty, and topic for an original complete problem with examples and test cases.</p>
        <p class="coding-provider-disclosure">When a provider accepts a run, your source code and input are sent to Judge0 CE. The public endpoint may block browser requests; never submit secrets or personal data.</p>
        <p class="coding-provider-disclosure" id="coding-execution-provider-status"></p>
        <p class="coding-provider-disclosure">Codeforces is metadata-only and is not used as a complete coding question. The original bank can be expanded by registering additional complete-question providers.</p>
        <p class="coding-provider-disclosure" id="coding-ai-status"></p>
      </div>
      <div class="coding-practice-filters">
        <label>Programming language
          <select id="coding-language" aria-label="Coding practice language"></select>
        </label>
        <label>Learning level
          <select id="coding-level" aria-label="Coding practice level">
            <option value="beginner">Beginner</option>
            <option value="foundation">Foundation</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
            <option value="expert">Expert</option>
          </select>
        </label>
        <label>Topic
          <select id="coding-topic" aria-label="Coding practice topic"></select>
        </label>
        <div class="coding-question-navigation">
          <button type="button" class="btn-cyber-secondary" id="coding-previous">PREVIOUS</button>
          <button type="button" class="btn-cyber-primary" id="coding-next">NEXT QUESTION</button>
        </div>
      </div>
      <section class="coding-progress-summary" aria-label="Coding practice statistics">
        <div><strong id="coding-solved-count">0</strong><span>Solved</span></div>
        <div><strong id="coding-attempted-count">0</strong><span>Attempts</span></div>
        <div><strong id="coding-accuracy">0%</strong><span>Accuracy</span></div>
        <p id="coding-progress-language">All statistics are saved to this player profile. Coding Practice does not award game coins or XP.</p>
      </section>
      <div class="coding-practice-layout">
        <section id="coding-question" class="coding-question-panel"></section>
        <section class="coding-execution-panel">
          <label for="coding-editor-container">Source code</label>
          <div id="coding-editor-container" class="coding-editor-mount"></div>
          <div class="coding-execution-actions">
            <button type="button" class="btn-cyber-primary" id="coding-run">RUN CODE</button>
            <button type="button" class="btn-cyber-secondary" id="coding-submit">SUBMIT</button>
          </div>
          <pre id="coding-execution-status" class="coding-execution-status" aria-live="polite"></pre>
          <div id="coding-html-preview" class="coding-html-preview dsa-hidden">
            <h3>Isolated HTML preview</h3>
            <iframe title="HTML coding practice preview" sandbox=""></iframe>
          </div>
        </section>
      </div>`;
    const editorMount = document.getElementById('coding-editor-container');
    if (window.CyberCodeEditor && editorMount) {
      this.editor = new window.CyberCodeEditor({
        container: editorMount,
        language: 'javascript',
        value: '',
        onSubmit: () => this.runCode(true)
      });
      this.editor.textarea.setAttribute('aria-label', 'Coding practice source');
    } else if (editorMount) {
      editorMount.textContent = 'The project code editor is unavailable.';
    }
    this.renderLanguages();
    document.getElementById('coding-language').addEventListener('change', () => {
      this.renderTopics();
      this.updateLanguageStatus();
      this.updateProgressStats();
      return this.nextQuestion();
    });
    document.getElementById('coding-level').addEventListener('change', () => {
      this.renderTopics();
      return this.nextQuestion();
    });
    document.getElementById('coding-topic').addEventListener('change', () => {
      return this.nextQuestion();
    });
    document.getElementById('coding-previous').addEventListener('click', () => this.previousQuestion());
    document.getElementById('coding-next').addEventListener('click', () => this.nextQuestion());
    document.getElementById('coding-run').addEventListener('click', () => this.runCode(false));
    document.getElementById('coding-submit').addEventListener('click', () => this.runCode(true));
    this.initialized = true;
  }

  render() {
    if (!this.initialized) this.initialize();
    this.renderLanguages();
    const aiStatus = document.getElementById('coding-ai-status');
    if (aiStatus) aiStatus.textContent = window.AIQuestionProviderStatus?.message ||
      'AI question generation is off; no backend configuration is available.';
    const executionStatus = document.getElementById('coding-execution-provider-status');
    if (executionStatus) executionStatus.textContent = window.Judge0ExecutionStatus?.message ||
      'Judge0 execution is unavailable until a provider is configured.';
    this.updateProgressStats();
    this.updateNavigation();
  }

  renderLanguages() {
    const select = document.getElementById('coding-language');
    if (!select) return;
    const previous = select.value;
    select.innerHTML = (window.WORLDS_CONFIG || []).map(world => {
      const accessible = window.GameState.isLanguageAccessible(world.id);
      return `<option value="${world.id}">${world.icon} ${world.name}${accessible ? '' : ' — premium locked'}</option>`;
    }).join('');
    if (previous && [...select.options].some(option => option.value === previous)) {
      select.value = previous;
    }
    this.renderTopics();
    this.updateLanguageStatus();
    this.updateProgressStats();
  }

  updateLanguageStatus() {
    const language = document.getElementById('coding-language')?.value || 'javascript';
    const status = document.getElementById('coding-provider-status');
    if (!status) return;
    status.textContent = window.GameState.isLanguageAccessible(language)
      ? 'Complete original questions are available for mapped topics. Some combinations may have no question yet.'
      : 'Premium language locked. Unlock it with coins or use an active membership before practising.';
    const runButton = document.getElementById('coding-run');
    const submitButton = document.getElementById('coding-submit');
    if (runButton) runButton.textContent = language === 'html' ? 'PREVIEW & RUN CHECKS' : 'RUN SAMPLE TESTS';
    if (submitButton) submitButton.textContent = language === 'html' ? 'SUBMIT HTML' : 'SUBMIT SOLUTION';
    this.editor?.setLanguage(language);
  }

  getTaxonomy(language) {
    const taxonomies = {
      javascript: [
        ['syntax', 'Syntax and fundamentals'], ['variables', 'Variables and data types'],
        ['operators', 'Operators and expressions'], ['conditions', 'Conditions and branching'],
        ['loops', 'Loops and iteration'], ['functions', 'Functions and scope'],
        ['arrays', 'Arrays and strings'], ['objects', 'Objects and prototypes'],
        ['collections', 'Maps, sets and collections'], ['oop', 'Classes and object-oriented JavaScript'],
        ['closures', 'Closures and higher-order functions'], ['modules', 'Modules and packages'],
        ['errors', 'Errors and exceptions'], ['async', 'Promises and asynchronous JavaScript'],
        ['dom', 'DOM and browser APIs'], ['events', 'Events and event loop'],
        ['regex', 'Regular expressions'], ['files', 'File and stream handling'],
        ['recursion', 'Recursion and backtracking'], ['searching', 'Searching algorithms'],
        ['sorting', 'Sorting algorithms'], ['dsa', 'Data structures and algorithms'],
        ['problem-solving', 'Problem solving'], ['real-world', 'Real-world JavaScript'],
        ['interview', 'Interview preparation']
      ],
      python: [
        ['syntax', 'Syntax and indentation'], ['variables', 'Variables and data types'],
        ['operators', 'Operators and expressions'], ['conditions', 'Conditions and branching'],
        ['loops', 'Loops and iteration'], ['functions', 'Functions and scope'],
        ['strings', 'Strings and formatting'], ['collections', 'Lists, tuples, sets and dictionaries'],
        ['comprehensions', 'Comprehensions and generators'], ['oop', 'Classes and object-oriented Python'],
        ['decorators', 'Decorators and closures'], ['modules', 'Modules and packages'],
        ['errors', 'Exceptions and error handling'], ['files', 'Files and context managers'],
        ['iterators', 'Iterators and protocols'], ['regex', 'Regular expressions'],
        ['recursion', 'Recursion and backtracking'], ['searching', 'Searching algorithms'],
        ['sorting', 'Sorting algorithms'], ['dsa', 'Data structures and algorithms'],
        ['problem-solving', 'Problem solving'], ['real-world', 'Real-world Python'],
        ['interview', 'Interview preparation']
      ],
      c: [
        ['syntax', 'Syntax and program structure'], ['variables', 'Variables, types and declarations'],
        ['operators', 'Operators and expressions'], ['conditions', 'Conditions and branching'],
        ['loops', 'Loops and iteration'], ['functions', 'Functions and scope'],
        ['arrays', 'Arrays and strings'], ['pointers', 'Pointers and pointer arithmetic'],
        ['structs', 'Structures, unions and enums'], ['memory', 'Dynamic memory management'],
        ['preprocessor', 'Preprocessor and header files'], ['files', 'File I/O'],
        ['errors', 'Errors and return codes'], ['recursion', 'Recursion and backtracking'],
        ['searching', 'Searching algorithms'], ['sorting', 'Sorting algorithms'],
        ['dsa', 'Data structures and algorithms'], ['problem-solving', 'Problem solving'],
        ['systems', 'Systems programming'], ['interview', 'Interview preparation']
      ],
      java: [
        ['syntax', 'Syntax and program structure'], ['variables', 'Variables and primitive types'],
        ['operators', 'Operators and expressions'], ['conditions', 'Conditions and branching'],
        ['loops', 'Loops and iteration'], ['methods', 'Methods, parameters and scope'],
        ['strings', 'Strings and text processing'], ['arrays', 'Arrays'],
        ['collections', 'Collections and generics'], ['oop', 'Classes, inheritance and polymorphism'],
        ['interfaces', 'Interfaces and abstraction'], ['exceptions', 'Exceptions and error handling'],
        ['files', 'File I/O and NIO'], ['streams', 'Streams and functional interfaces'],
        ['concurrency', 'Threads and concurrency'], ['jvm', 'JVM and memory concepts'],
        ['recursion', 'Recursion and backtracking'], ['searching', 'Searching algorithms'],
        ['sorting', 'Sorting algorithms'], ['dsa', 'Data structures and algorithms'],
        ['problem-solving', 'Problem solving'], ['real-world', 'Real-world Java'],
        ['interview', 'Interview preparation']
      ],
      html: [
        ['document', 'Document structure and metadata'], ['elements', 'Elements and attributes'],
        ['semantic', 'Semantic HTML'], ['links', 'Links and navigation'],
        ['lists', 'Lists and page content'], ['tables', 'Accessible data tables'],
        ['forms', 'Forms and controls'], ['validation', 'Input types and form validation'],
        ['accessibility', 'Accessibility and ARIA'], ['media', 'Images, audio and video'],
        ['embedded', 'Embedded content and iframes'], ['metadata', 'Metadata and search markup'],
        ['templates', 'Templates and web components'], ['security', 'Safe embedding and content policies'],
        ['page-building', 'Real-world page building']
      ],
      cpp: [
        ['syntax', 'Syntax and program structure'], ['variables', 'Types, declarations and const'],
        ['operators', 'Operators and expressions'], ['conditions', 'Conditions and branching'],
        ['loops', 'Loops and iteration'], ['functions', 'Functions and overloads'],
        ['arrays', 'Arrays, strings and views'], ['stl', 'STL containers and algorithms'],
        ['oop', 'Classes, inheritance and polymorphism'], ['templates', 'Templates and generics'],
        ['memory', 'Pointers, ownership and memory'], ['raii', 'RAII and smart pointers'],
        ['exceptions', 'Exceptions and error handling'], ['files', 'Streams and file I/O'],
        ['concurrency', 'Threads and concurrency'], ['modern-cpp', 'Modern C++ features'],
        ['recursion', 'Recursion and backtracking'], ['searching', 'Searching algorithms'],
        ['sorting', 'Sorting algorithms'], ['dsa', 'Data structures and algorithms'],
        ['problem-solving', 'Problem solving'], ['real-world', 'Real-world C++'],
        ['interview', 'Interview preparation']
      ],
      csharp: [
        ['syntax', 'Syntax and program structure'], ['variables', 'Types and variables'],
        ['operators', 'Operators and expressions'], ['conditions', 'Conditions and branching'],
        ['loops', 'Loops and iteration'], ['methods', 'Methods, parameters and scope'],
        ['arrays', 'Arrays and strings'], ['collections', 'Collections and generics'],
        ['oop', 'Classes, records and object-oriented C#'], ['interfaces', 'Interfaces and abstraction'],
        ['linq', 'LINQ and query expressions'], ['exceptions', 'Exceptions and error handling'],
        ['files', 'File I/O'], ['async', 'Async, tasks and cancellation'],
        ['delegates', 'Delegates, events and lambdas'], ['dotnet', '.NET runtime concepts'],
        ['unity', 'Unity scripting concepts'], ['recursion', 'Recursion and backtracking'],
        ['searching', 'Searching algorithms'], ['sorting', 'Sorting algorithms'],
        ['dsa', 'Data structures and algorithms'], ['problem-solving', 'Problem solving'],
        ['real-world', 'Real-world C#'], ['interview', 'Interview preparation']
      ],
      go: [
        ['syntax', 'Syntax and package structure'], ['variables', 'Types, variables and declarations'],
        ['operators', 'Operators and expressions'], ['conditions', 'Conditions and branching'],
        ['loops', 'Loops and iteration'], ['functions', 'Functions and multiple returns'],
        ['arrays', 'Arrays, slices and strings'], ['maps', 'Maps and collections'],
        ['structs', 'Structs and composition'], ['interfaces', 'Interfaces and methods'],
        ['errors', 'Errors and error handling'], ['files', 'Files and I/O'],
        ['goroutines', 'Goroutines and concurrency'], ['channels', 'Channels and synchronization'],
        ['packages', 'Modules and packages'], ['testing', 'Testing and tooling'],
        ['recursion', 'Recursion and backtracking'], ['searching', 'Searching algorithms'],
        ['sorting', 'Sorting algorithms'], ['dsa', 'Data structures and algorithms'],
        ['problem-solving', 'Problem solving'], ['real-world', 'Real-world Go'],
        ['interview', 'Interview preparation']
      ],
      ruby: [
        ['syntax', 'Syntax and fundamentals'], ['variables', 'Variables, types and symbols'],
        ['operators', 'Operators and expressions'], ['conditions', 'Conditions and branching'],
        ['loops', 'Loops and iteration'], ['methods', 'Methods, parameters and scope'],
        ['strings', 'Strings and text processing'], ['collections', 'Arrays, hashes and enumerables'],
        ['blocks', 'Blocks, procs and lambdas'], ['oop', 'Classes and object-oriented Ruby'],
        ['modules', 'Modules, mixins and namespaces'], ['exceptions', 'Exceptions and error handling'],
        ['files', 'File I/O'], ['iterators', 'Iterators and enumerators'],
        ['metaprogramming', 'Metaprogramming'], ['gems', 'Gems and package management'],
        ['recursion', 'Recursion and backtracking'], ['searching', 'Searching algorithms'],
        ['sorting', 'Sorting algorithms'], ['dsa', 'Data structures and algorithms'],
        ['problem-solving', 'Problem solving'], ['real-world', 'Real-world Ruby'],
        ['interview', 'Interview preparation']
      ],
      swift: [
        ['syntax', 'Syntax and program structure'], ['variables', 'Types, constants and variables'],
        ['operators', 'Operators and expressions'], ['conditions', 'Conditions and branching'],
        ['loops', 'Loops and iteration'], ['functions', 'Functions and scope'],
        ['strings', 'Strings and text processing'], ['collections', 'Arrays, sets and dictionaries'],
        ['optionals', 'Optionals and safe unwrapping'], ['structs', 'Structs and value semantics'],
        ['oop', 'Classes and object-oriented Swift'], ['protocols', 'Protocols and extensions'],
        ['closures', 'Closures and higher-order functions'], ['errors', 'Errors and throwing functions'],
        ['files', 'File handling'], ['concurrency', 'Concurrency and async/await'],
        ['generics', 'Generics and associated types'], ['recursion', 'Recursion and backtracking'],
        ['searching', 'Searching algorithms'], ['sorting', 'Sorting algorithms'],
        ['dsa', 'Data structures and algorithms'], ['problem-solving', 'Problem solving'],
        ['real-world', 'Real-world Swift'], ['interview', 'Interview preparation']
      ]
    };
    const algorithmTopics = [
      ['hash-maps', 'Hash Maps and Sets'],
      ['two-pointers', 'Two Pointers'],
      ['sliding-window', 'Sliding Window'],
      ['linked-lists', 'Linked Lists'],
      ['stacks-queues', 'Stacks and Queues'],
      ['trees', 'Trees'],
      ['dynamic-programming', 'Dynamic Programming'],
      ['greedy', 'Greedy Algorithms'],
      ['bit-manipulation', 'Bit Manipulation']
    ];
    Object.keys(taxonomies).filter(language => language !== 'html').forEach(language => {
      taxonomies[language].push(...algorithmTopics);
    });
    return taxonomies[language] || [];
  }

  renderTopics() {
    const language = document.getElementById('coding-language')?.value || 'javascript';
    const level = document.getElementById('coding-level')?.value || 'beginner';
    const topic = document.getElementById('coding-topic');
    if (!topic) return;
    const previous = topic.value;
    const localQuestions = window.CURATED_CODING_BANK || [];
    const taxonomy = this.getTaxonomy(language);
    const availableTopics = new Set(localQuestions
      .filter(question => question.difficulty === level)
      .flatMap(question => question.languageTopics?.[language] || []));
    const providerMayGenerate = window.AIQuestionProviderStatus?.configured === true;
    topic.innerHTML = taxonomy.map(([id, title]) => {
      const supplyLabel = availableTopics.has(id) ? '' : providerMayGenerate ? ' · AI source' : ' · no questions yet';
      return `<option value="${id}">${title}${supplyLabel}</option>`;
    }).join('');
    const stillAvailable = taxonomy.some(([id]) => id === previous && availableTopics.has(id));
    const firstAvailable = taxonomy.find(([id]) => availableTopics.has(id));
    if (stillAvailable) topic.value = previous;
    else if (firstAvailable) topic.value = firstAvailable[0];
    else if (taxonomy.some(([id]) => id === previous)) topic.value = previous;
    else if (taxonomy.length) topic.value = taxonomy[0][0];
  }

  updateProgressStats() {
    const language = document.getElementById('coding-language')?.value || null;
    const stats = window.GameState.getCodingPracticeStats?.(language) || { solved: 0, attempted: 0, accuracy: 0 };
    const solved = document.getElementById('coding-solved-count');
    const attempted = document.getElementById('coding-attempted-count');
    const accuracy = document.getElementById('coding-accuracy');
    const label = document.getElementById('coding-progress-language');
    if (solved) solved.textContent = String(stats.solved);
    if (attempted) attempted.textContent = String(stats.attempted);
    if (accuracy) accuracy.textContent = `${stats.accuracy}%`;
    if (label) {
      const languageName = window.WORLDS_CONFIG?.find(world => world.id === language)?.name || 'All languages';
      label.textContent = `Statistics for ${languageName}. Saved to this player profile; Coding Practice does not award game coins or XP.`;
    }
  }

  updateNavigation() {
    const previous = document.getElementById('coding-previous');
    if (previous) previous.disabled = this.historyIndex <= 0;
  }

  clearCurrentQuestion() {
    this.currentQuestion = null;
    const question = document.getElementById('coding-question');
    const status = document.getElementById('coding-execution-status');
    const preview = document.getElementById('coding-html-preview');
    if (question) question.innerHTML = '<p class="practice-empty">Loading a complete question for these filters…</p>';
    this.editor?.setValue('');
    if (status) status.textContent = 'Select a complete problem before running or submitting.';
    if (preview) preview.classList.add('dsa-hidden');
  }

  saveSessionHistory() {
    try {
      window.sessionStorage?.setItem('GLITCH_RUNNER_CODING_PRACTICE_HISTORY_V2', JSON.stringify({
        history: this.sessionHistory,
        currentIndex: this.historyIndex
      }));
      this.historyStorageError = null;
      return true;
    } catch (error) {
      this.historyStorageError = error.message || 'storage-unavailable';
      return false;
    }
  }

  getProgressKey(language, questionId) {
    return `${language}:${questionId}`;
  }

  hasAttempted(language, questionId) {
    const key = this.getProgressKey(language, questionId);
    return Boolean(window.GameState.data?.codingPracticeProgress?.questions?.[key]?.attempts);
  }

  async loadQuestionRecord(record, direction, loadId = this.questionLoadId) {
    const historyKey = this.getProgressKey(record.language, record.id);
    let question = this.questionCache.get(historyKey) ||
      (record.questionSnapshot &&
        window.CodePracticeProviders.isCompleteQuestion(record.questionSnapshot) &&
        record.questionSnapshot.id === record.id
        ? record.questionSnapshot : null);
    if (!question) {
      let result;
      try {
        result = await window.CodePracticeProviders.fetchQuestions({
          language: record.language,
          level: record.level,
          topic: record.topic,
          requireComplete: true
        });
      } catch (error) {
        if (loadId !== this.questionLoadId) return false;
        const status = document.getElementById('coding-provider-status');
        if (status) status.textContent = `Question history unavailable: ${error.message || 'provider request failed'}`;
        return false;
      }
      if (loadId !== this.questionLoadId) return false;
      question = result.questions.find(item => item.id === record.id);
      if (!question) {
        const status = document.getElementById('coding-provider-status');
        if (status) status.textContent = result.failures?.length
          ? `Question history unavailable: ${result.failures.map(item => `${item.providerId} (${item.error})`).join(', ')}`
          : 'This question is no longer available from the registered providers.';
        return false;
      }
    }
    if (loadId !== this.questionLoadId) return false;
    this.currentQuestion = question;
    this.questionCache.set(historyKey, question);
    this.historyIndex += direction;
    document.getElementById('coding-language').value = record.language;
    document.getElementById('coding-level').value = record.level;
    this.renderTopics();
    document.getElementById('coding-topic').value = record.topic;
    this.renderQuestion(question);
    this.updateLanguageStatus();
    this.updateProgressStats();
    this.updateNavigation();
    this.saveSessionHistory();
    return true;
  }

  async restoreCurrentQuestion() {
    if (this.historyIndex < 0 || !this.sessionHistory[this.historyIndex]) return false;
    const record = this.sessionHistory[this.historyIndex];
    document.getElementById('coding-language').value = record.language;
    document.getElementById('coding-level').value = record.level;
    this.renderTopics();
    document.getElementById('coding-topic').value = record.topic;
    return this.loadQuestionRecord(record, 0);
  }

  async previousQuestion() {
    if (this.historyIndex <= 0) return;
    const record = this.sessionHistory[this.historyIndex - 1];
    const loadId = ++this.questionLoadId;
    const loaded = await this.loadQuestionRecord(record, -1, loadId);
    if (!loaded && loadId === this.questionLoadId) this.renderQuestionUnavailable();
  }

  async nextQuestion() {
    const loadId = ++this.questionLoadId;
    const language = document.getElementById('coding-language').value;
    const level = document.getElementById('coding-level').value;
    const topic = document.getElementById('coding-topic').value;
    const status = document.getElementById('coding-provider-status');
    const previousQuestion = this.currentQuestion;
    if (!window.GameState.isLanguageAccessible(language)) {
      if (status) status.textContent = 'This language is premium locked.';
      document.getElementById('coding-question').innerHTML =
        '<h2>Language locked</h2><p>Unlock this language to load and solve its coding questions.</p>';
      this.editor?.setValue('');
      return;
    }
    this.clearCurrentQuestion();
    if (status) status.textContent = 'Loading complete questions from the original question bank…';
    if (this.historyIndex < this.sessionHistory.length - 1) {
      const record = this.sessionHistory[this.historyIndex + 1];
      if (record.language === language && record.level === level && record.topic === topic) {
        if (await this.loadQuestionRecord(record, 1, loadId)) return;
      }
    }
    let result;
    try {
      result = await window.CodePracticeProviders.fetchQuestions({
        language, level, topic, requireComplete: true
      });
    } catch (error) {
      if (loadId !== this.questionLoadId) return;
      if (status) status.textContent = `Question source unavailable: ${error.message || 'provider request failed'}`;
      this.renderQuestionUnavailable(language, level, topic);
      return;
    }
    if (loadId !== this.questionLoadId) return;
    const historyKey = question => `${language}:${question.id}`;
    const available = result.questions.filter(question =>
      !this.history.has(historyKey(question)) &&
      !this.history.has(question.id) &&
      !this.hasAttempted(language, question.id)
    );
    const exhausted = available.length === 0;
    const attemptedFiltered = result.questions.filter(question => !this.hasAttempted(language, question.id));
    const repeatedPool = available.length
      ? available
      : attemptedFiltered.length ? attemptedFiltered : result.questions;
    const withoutCurrent = repeatedPool.filter(question =>
      historyKey(question) !== (previousQuestion && historyKey(previousQuestion))
    );
    const pool = withoutCurrent.length ? withoutCurrent : repeatedPool;
    if (!pool.length) {
      if (status) status.textContent = result.failures?.length
        ? `Provider unavailable: ${result.failures.map(item => `${item.providerId} (${item.error})`).join(', ')}`
        : 'No complete question is mapped to this language, difficulty, and topic yet. Choose another topic or difficulty.';
      this.renderQuestionUnavailable(language, level, topic);
      return;
    }
    const question = pool[Math.floor(Math.random() * pool.length)];
    this.history.add(historyKey(question));
    this.sessionHistory = this.sessionHistory.slice(0, this.historyIndex + 1);
    const record = { language, level, topic, id: question.id, questionSnapshot: question };
    this.sessionHistory.push(record);
    this.historyIndex = this.sessionHistory.length - 1;
    this.saveSessionHistory();
    this.currentQuestion = question;
    this.questionCache.set(historyKey(question), question);
    if (status) {
      const historyWarning = this.historyStorageError
        ? ` · History not persisted (${this.historyStorageError})` : '';
      const providerWarning = result.failures?.length
        ? ` · Additional sources unavailable: ${result.failures.map(item => `${item.providerId} (${item.error})`).join(', ')}`
        : '';
      status.textContent = `${exhausted ? 'All eligible questions were seen; starting another pass. ' : ''}Source: ${question.source} · ${question.attribution}${providerWarning}${historyWarning}`;
    }
    this.renderQuestion(question);
    this.updateNavigation();
  }

  renderQuestion(question) {
    const languageName = window.WORLDS_CONFIG?.find(world => world.id === question.language)?.name || question.language;
    const topicName = question.topicTitle || question.topic;
    const difficultyName = question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1);
    document.getElementById('coding-question').innerHTML = `
      <p class="coding-question-meta">${this.escapeHtml(languageName)} · ${this.escapeHtml(topicName)} · ${this.escapeHtml(difficultyName)}${question.generated ? ' · AI-GENERATED' : ''}</p>
      <h2>${this.escapeHtml(question.title)}</h2>
      <p>${this.escapeHtml(question.statement)}</p>
      <h3>Input format</h3><p>${this.escapeHtml(question.inputFormat)}</p>
      <h3>Output format</h3><p>${this.escapeHtml(question.outputFormat)}</p>
      ${question.constraints.length ? `<h3>Constraints</h3><ul>${question.constraints.map(item => `<li>${this.escapeHtml(item)}</li>`).join('')}</ul>` : ''}
      ${question.examples.length ? `<h3>Examples</h3>${question.examples.map(example => `
        <div class="coding-example">
          <strong>Input</strong><pre>${this.escapeHtml(example.input)}</pre>
          <strong>Output</strong><pre>${this.escapeHtml(example.output)}</pre>
          ${example.explanation ? `<p>${this.escapeHtml(example.explanation)}</p>` : ''}
        </div>`).join('')}` : ''}
      <p class="coding-runnable-note">${question.testCases.length} local problem test cases · ${this.escapeHtml(question.license)} · ${this.escapeHtml(question.attribution)}</p>`;
    this.editor?.setValue(question.starterCode);
    document.getElementById('coding-execution-status').textContent = 'Ready.';
    document.getElementById('coding-html-preview')?.classList.add('dsa-hidden');
  }

  renderQuestionUnavailable(language, level, topic) {
    this.currentQuestion = null;
    const alternatives = (window.CURATED_CODING_BANK || [])
      .filter(question => question.difficulty === level && question.languageTopics?.[language])
      .flatMap(question => question.languageTopics[language])
      .filter((id, index, topics) => id !== topic && topics.indexOf(id) === index)
      .map(id => {
        const title = this.getTaxonomy(language).find(([topicId]) => topicId === id)?.[1] || id;
        return `<button type="button" class="practice-topic-alternative" data-topic="${this.escapeHtml(id)}">${this.escapeHtml(title)}</button>`;
      });
    document.getElementById('coding-question').innerHTML = `
      <h2>No question for this topic yet</h2>
      <p>This language, difficulty, and topic combination has no complete question. Choose another available topic${alternatives.length ? ' below' : ' or change the difficulty or language'}.</p>
      ${alternatives.length ? `<div class="practice-topic-alternatives">${alternatives.join('')}</div>` : ''}`;
    document.getElementById('coding-question').querySelectorAll('[data-topic]').forEach(button => {
      button.addEventListener('click', () => {
        document.getElementById('coding-topic').value = button.dataset.topic;
        this.nextQuestion();
      });
    });
    if (this.editor) this.editor.setValue('');
    else document.getElementById('coding-editor-container').textContent = 'The project code editor is unavailable.';
    document.getElementById('coding-execution-status').textContent =
      'No code was executed. Try another language, difficulty, or topic.';
  }

  async runCode(submit) {
    const language = document.getElementById('coding-language').value;
    if (!window.GameState.isLanguageAccessible(language)) {
      document.getElementById('coding-execution-status').textContent = 'This premium language is locked.';
      return;
    }
    if (!this.currentQuestion) {
      document.getElementById('coding-execution-status').textContent = 'Get a complete coding question before running or submitting code.';
      return;
    }
    if (!this.editor) {
      document.getElementById('coding-execution-status').textContent =
        'The project code editor is unavailable. Your code was not submitted.';
      return;
    }
    if (language === 'html') {
      this.runHtmlQuestion(submit);
      return;
    }
    if (!window.Judge0Execution) {
      document.getElementById('coding-execution-status').textContent = 'Execution provider is unavailable. Your code was not submitted.';
      return;
    }
    const status = document.getElementById('coding-execution-status');
    const testCases = submit
      ? this.currentQuestion.testCases
      : this.currentQuestion.testCases.filter(testCase => testCase.visibility === 'sample');
    if (!testCases.length) {
      status.textContent = 'No runnable test cases are configured for this question.';
      return;
    }
    status.textContent = `Running ${testCases.length} ${submit ? 'submission' : 'sample'} test case(s) through Judge0…`;
    try {
      const result = await window.Judge0Execution.executeTestCases(
        language,
        this.editor?.getValue() || '',
        testCases,
        progress => {
          status.textContent = `Judge0 test ${progress.index} of ${progress.total}…`;
        }
      );
      const lines = result.results.map(testResult =>
        `${testResult.passed ? 'PASS' : 'FAIL'} ${testResult.description}: ${testResult.status}` +
        (testResult.output ? `\n${testResult.output}` : '') +
        (testResult.error ? `\n${testResult.error}` : '')
      );
      status.textContent = `${result.allPassed ? 'All selected tests passed.' : 'Some tests failed.'}\n${lines.join('\n')}`;
      if (submit) this.recordSubmission(result);
    } catch (error) {
      status.textContent = `Execution unavailable: ${error.message || 'Judge0 could not run this code.'}`;
    }
  }

  recordSubmission(result) {
    const language = document.getElementById('coding-language').value;
    const saved = window.GameState.recordCodingPracticeAttempt(
      this.currentQuestion.id,
      language,
      result.allPassed,
      this.getFailureVerdict(result)
    );
    if (!saved.success) {
      document.getElementById('coding-execution-status').textContent +=
        `\nProgress could not be saved (${saved.reason}). No game rewards were granted.`;
      return;
    }
    if (saved.firstSolve) {
      document.getElementById('coding-execution-status').textContent += '\nQuestion marked solved.';
    }
    this.updateProgressStats();
  }

  getFailureVerdict(result) {
    const failed = result.results.find(item => !item.passed);
    const description = String(failed?.status || '').toLowerCase();
    if (description.includes('compilation')) return 'compilation-error';
    if (description.includes('runtime')) return 'runtime-error';
    if (description.includes('time limit')) return 'time-limit';
    if (description.includes('unavailable')) return 'provider-error';
    return result.allPassed ? 'accepted' : 'wrong-answer';
  }

  runHtmlQuestion(submit) {
    const source = this.editor?.getValue() || '';
    const preview = document.getElementById('coding-html-preview');
    const frame = preview.querySelector('iframe');
    preview.classList.remove('dsa-hidden');
    frame.srcdoc = source;
    const parsed = new DOMParser().parseFromString(source, 'text/html');
    const testCases = submit
      ? this.currentQuestion.testCases
      : this.currentQuestion.testCases.filter(testCase => testCase.visibility === 'sample');
    const results = testCases.map(testCase => {
      const failedChecks = testCase.checks.filter(check => !parsed.querySelector(check.selector));
      if (testCase.requiresDoctype && !parsed.doctype) {
        failedChecks.push({ selector: '<!doctype html>' });
      }
      (testCase.forbiddenAttributes || []).forEach(rule => {
        const element = parsed.querySelector(rule.selector);
        const value = element?.getAttribute(rule.attribute) || '';
        const tokens = value.split(/\s+/).filter(Boolean);
        if (rule.tokens.some(token => tokens.includes(token))) failedChecks.push({ selector: rule.selector, attribute: rule.attribute });
      });
      return {
        description: testCase.visibility === 'hidden' ? 'Hidden test' : testCase.description,
        passed: failedChecks.length === 0,
        details: failedChecks.map(check => check.attribute
          ? `Forbidden ${check.attribute} token on ${check.selector}`
          : `Missing required element: ${check.selector}`)
      };
    });
    const passed = results.filter(result => result.passed).length;
    const details = results.map(result =>
      `${result.passed ? 'PASS' : 'FAIL'} ${result.description}${result.details.length ? `\n${result.details.join('\n')}` : ''}`
    );
    document.getElementById('coding-execution-status').textContent =
      `Rendered in a sandboxed iframe with an opaque origin; HTML was not sent to Judge0.\n` +
      `${passed}/${results.length} ${submit ? 'submission' : 'sample'} checks passed.\n${details.join('\n')}`;
    if (submit) {
      const saved = window.GameState.recordCodingPracticeAttempt(
        this.currentQuestion.id,
        'html',
        passed === results.length && results.length > 0,
        passed === results.length && results.length > 0 ? 'accepted' : 'wrong-answer'
      );
      if (!saved.success) {
        document.getElementById('coding-execution-status').textContent +=
          `\nProgress could not be saved (${saved.reason}). No game rewards were granted.`;
      } else {
        if (saved.firstSolve) {
          document.getElementById('coding-execution-status').textContent += '\nQuestion marked solved.';
        }
        this.updateProgressStats();
      }
    }
  }

  escapeHtml(value) {
    return String(value || '').replace(/[&<>"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);
  }
}

window.CodingPractice = new CodingPracticeManager();

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

class FakeElement {
  constructor(id) {
    this.id = id;
    this.value = '';
    this.options = [];
    this.listeners = {};
    this.textContent = '';
    this.disabled = false;
    this.classList = { add() {}, remove() {} };
  }

  set innerHTML(value) {
    this.html = value;
    if (['coding-language', 'coding-level', 'coding-topic'].includes(this.id)) {
      const previous = this.value;
      this.options = Array.from(value.matchAll(/<option value="([^"]*)">/g), match => ({ value: match[1] }));
      this.value = this.options.some(option => option.value === previous)
        ? previous : this.options[0]?.value || '';
    }
  }

  get innerHTML() {
    return this.html || '';
  }

  addEventListener(type, listener) {
    this.listeners[type] = listener;
  }

  async dispatch(type) {
    return this.listeners[type]?.({ target: this });
  }

  querySelectorAll() {
    return [];
  }
}

const ids = [
  'coding-practice-root', 'coding-language', 'coding-level', 'coding-topic',
  'coding-provider-status', 'coding-execution-provider-status', 'coding-ai-status',
  'coding-previous', 'coding-next', 'coding-solved-count', 'coding-attempted-count',
  'coding-accuracy', 'coding-progress-language', 'coding-question',
  'coding-editor-container', 'coding-run', 'coding-submit', 'coding-execution-status',
  'coding-html-preview'
];
const elements = Object.fromEntries(ids.map(id => [id, new FakeElement(id)]));
elements['coding-level'].value = 'beginner';
const storage = new Map();
const questions = [
  { id: 'js-beginner-1', language: 'javascript', difficulty: 'beginner', topic: 'loops', title: 'First loop', statement: 'Add values.', starterCode: 'let answer = 0;' },
  { id: 'js-beginner-2', language: 'javascript', difficulty: 'beginner', topic: 'loops', title: 'Second loop', statement: 'Count values.', starterCode: 'let count = 0;' },
  { id: 'js-foundation-1', language: 'javascript', difficulty: 'foundation', topic: 'arrays', title: 'Array total', statement: 'Sum values.', starterCode: 'let total = 0;' },
  { id: 'py-beginner-1', language: 'python', difficulty: 'beginner', topic: 'loops', title: 'Python loop', statement: 'Count values.', starterCode: 'count = 0' }
];
questions.forEach(question => {
  question.languageTopics = { [question.language]: [question.topic] };
  question.inputFormat = 'One line of input.';
  question.outputFormat = 'Print the result.';
  question.constraints = ['1 <= n <= 10'];
  question.examples = [{ input: '1\n', output: '1\n' }];
  question.testCases = [{ stdin: '1\n', expectedOutput: '1\n', visibility: 'sample', description: 'One value' }];
});

class FakeEditor {
  constructor(options) {
    this.value = options.value;
    this.language = options.language;
    this.textarea = { setAttribute() {} };
  }

  setValue(value) { this.value = value; }
  getValue() { return this.value; }
  setLanguage(language) { this.language = language; }
}

const context = {
  window: {
    sessionStorage: {
      getItem: key => storage.get(key) || null,
      setItem: (key, value) => storage.set(key, value)
    },
    WORLDS_CONFIG: [
      { id: 'javascript', name: 'JavaScript', icon: 'JS' },
      { id: 'python', name: 'Python', icon: 'PY' }
    ],
    GameState: {
      isLanguageAccessible: () => true,
      getCodingPracticeStats: () => ({ solved: 0, attempted: 0, accuracy: 0 }),
      data: { codingPracticeProgress: { questions: {} } }
    },
    CyberCodeEditor: FakeEditor,
    AIQuestionProviderStatus: { configured: false },
    CURATED_CODING_BANK: questions,
    CodePracticeProviders: {
      isCompleteQuestion: question => Boolean(question?.statement && question?.starterCode),
      async fetchQuestions(criteria) {
        return {
          questions: questions
            .filter(question => question.language === criteria.language &&
              question.difficulty === criteria.level && question.topic === criteria.topic)
            .map(question => ({
              ...question,
              source: 'Test fixture',
              attribution: 'Original test question',
              license: 'GLITCH-RUNNER-ORIGINAL'
            })),
          failures: []
        };
      }
    }
  },
  document: { getElementById: id => elements[id] || null },
  Set,
  Map,
  Math,
  Date,
  JSON,
  Number,
  Object,
  String
};
vm.createContext(context);
vm.runInContext(
  fs.readFileSync(path.join(__dirname, '..', 'js', 'learning', 'codingPracticeManager.js'), 'utf8'),
  context
);

async function run() {
  const manager = new context.window.CodingPractice.constructor();
  await manager.open();
  assert.ok(manager.currentQuestion, 'opening practice should load a question');
  assert.strictEqual(elements['coding-question'].innerHTML.includes(manager.currentQuestion.title), true);
  assert.strictEqual(manager.editor.value, manager.currentQuestion.starterCode);
  const firstQuestion = manager.currentQuestion.id;

  await elements['coding-next'].dispatch('click');
  assert.notStrictEqual(manager.currentQuestion.id, firstQuestion, 'Next should load a different question');
  await elements['coding-previous'].dispatch('click');
  assert.strictEqual(manager.currentQuestion.id, firstQuestion, 'Previous should restore the prior question');

  elements['coding-level'].value = 'foundation';
  await elements['coding-level'].dispatch('change');
  assert.strictEqual(manager.currentQuestion?.id, 'js-foundation-1',
    `difficulty refresh failed (${elements['coding-provider-status'].textContent}; topic=${elements['coding-topic'].value})`);

  elements['coding-level'].value = 'beginner';
  await elements['coding-level'].dispatch('change');
  elements['coding-language'].value = 'python';
  await elements['coding-language'].dispatch('change');
  assert.strictEqual(manager.currentQuestion.id, 'py-beginner-1');
  assert.strictEqual(manager.editor.language, 'python');

  elements['coding-topic'].value = 'trees';
  await elements['coding-topic'].dispatch('change');
  assert.strictEqual(manager.currentQuestion, null);
  assert.match(elements['coding-question'].innerHTML, /No question for this topic yet/);
  assert.match(elements['coding-question'].innerHTML, /another available topic/);
  console.log('PASS automatic first question, language/difficulty/topic refresh, next/previous, starter code, and empty-topic guidance');
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});

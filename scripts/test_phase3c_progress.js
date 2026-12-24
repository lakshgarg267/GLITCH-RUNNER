const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const stateSource = fs.readFileSync(path.join(__dirname, '..', 'js', 'state.js'), 'utf8');
const storageKey = 'GLITCH_RUNNER_DATA_V1';

function createState(initialStorage = {}, setItem = null) {
  const values = new Map(Object.entries(initialStorage));
  const localStorage = {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => {
      if (setItem) return setItem(key, value, values);
      values.set(key, String(value));
    },
    removeItem: key => values.delete(key)
  };
  const context = {
    window: { location: { reload() {} } },
    localStorage,
    console: { warn() {}, error() {} },
    Date,
    Set,
    Math,
    JSON
  };
  vm.createContext(context);
  vm.runInContext(stateSource, context);
  return { state: context.window.GameState, values };
}

function test(name, fn) {
  fn();
  console.log(`PASS ${name}`);
}

test('coding-practice progress initializes separately from MCQ and campaign progress', () => {
  const { state } = createState();
  assert.deepStrictEqual({ ...state.data.codingPracticeProgress.questions }, {});
  assert.deepStrictEqual({ ...state.data.practiceProgress.questions }, {});
  assert.deepStrictEqual({ ...state.data.learningProgress.missions }, {});
});

test('coding submissions persist attempts, first solve, accepted count, and accurate stats without game rewards', () => {
  const { state, values } = createState();
  const coins = state.data.player.coins;
  const xp = state.data.player.xp;

  const failed = state.recordCodingPracticeAttempt('gr-solar-array-total-v1', 'javascript', false, 'wrong-answer');
  const solved = state.recordCodingPracticeAttempt('gr-solar-array-total-v1', 'javascript', true, 'accepted');
  const repeatedSolve = state.recordCodingPracticeAttempt('gr-solar-array-total-v1', 'javascript', true, 'accepted');

  assert.strictEqual(failed.success, true);
  assert.strictEqual(failed.firstSolve, false);
  assert.strictEqual(solved.firstSolve, true);
  assert.strictEqual(repeatedSolve.firstSolve, false);
  assert.deepStrictEqual({ ...state.getCodingPracticeStats('javascript') }, {
    attempted: 3,
    solved: 1,
    accuracy: 67
  });
  assert.strictEqual(state.data.player.coins, coins);
  assert.strictEqual(state.data.player.xp, xp);

  const saved = JSON.parse(values.get(storageKey));
  assert.strictEqual(saved.codingPracticeProgress.questions['javascript:gr-solar-array-total-v1'].attempts, 3);
  const reloaded = createState({ [storageKey]: JSON.stringify(saved) }).state;
  assert.deepStrictEqual({ ...reloaded.getCodingPracticeStats('javascript') }, {
    attempted: 3,
    solved: 1,
    accuracy: 67
  });
  console.log('PASS coding progress survives reload and grants no XP or coins');
});

test('legacy saves migrate without dropping unrelated player and MCQ data', () => {
  const legacy = {
    player: { username: 'Preserved', coins: 777, xp: 456, levelsCompleted: 9 },
    practiceProgress: {
      questions: {
        'javascript_lvl_1': { attempts: 2, correctAttempts: 1, lastCorrect: false }
      }
    }
  };
  const { state } = createState({ [storageKey]: JSON.stringify(legacy) });
  assert.strictEqual(state.data.player.username, 'Preserved');
  assert.strictEqual(state.data.player.coins, 777);
  assert.strictEqual(state.data.player.xp, 456);
  assert.strictEqual(state.data.practiceProgress.questions.javascript_lvl_1.attempts, 2);
  assert.deepStrictEqual({ ...state.data.codingPracticeProgress.questions }, {});
});

test('invalid coding attempts are rejected and failed persistence rolls back the progress update', () => {
  const normal = createState().state;
  assert.strictEqual(
    normal.recordCodingPracticeAttempt('q1', 'unknown-language', true).success,
    false
  );
  assert.strictEqual(
    normal.recordCodingPracticeAttempt('', 'javascript', true).success,
    false
  );

  const failing = createState({}, () => { throw new Error('fixture storage failure'); }).state;
  const before = failing.data.codingPracticeProgress;
  const result = failing.recordCodingPracticeAttempt('q1', 'javascript', true);
  assert.strictEqual(result.success, false);
  assert.strictEqual(result.reason, 'save-failed');
  assert.strictEqual(failing.data.codingPracticeProgress, before);
  assert.deepStrictEqual({ ...failing.data.codingPracticeProgress.questions }, {});
});

console.log('All Phase 3C coding progress tests passed.');

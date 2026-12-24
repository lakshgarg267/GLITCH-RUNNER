const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const languages = ['javascript', 'python', 'c', 'java', 'html', 'cpp', 'csharp', 'go', 'ruby', 'swift'];
const curriculumContext = { window: {} };
vm.createContext(curriculumContext);

languages.forEach(language => {
  const file = path.join(root, 'js', 'curriculum', `${language}.js`);
  vm.runInContext(fs.readFileSync(file, 'utf8'), curriculumContext);
});
vm.runInContext(fs.readFileSync(path.join(root, 'js', 'levels.js'), 'utf8'), curriculumContext);
vm.runInContext(fs.readFileSync(path.join(root, 'js', 'learning', 'practiceManager.js'), 'utf8'), curriculumContext);

const practice = curriculumContext.window.Practice;
const questions = practice.buildQuestionBank();
assert.strictEqual(questions.length, 727, 'All original MCQ and boss-phase screens must be mapped.');
assert.strictEqual(practice.mappingErrors.length, 0, 'Every eligible source question must map cleanly.');
assert.strictEqual(new Set(questions.map(question => question.id)).size, questions.length, 'Practice IDs must be unique.');
assert.strictEqual(new Set(questions.map(question => question.world.id)).size, 10, 'All ten language worlds must be represented.');
assert(questions.every(question =>
  question.prompt && question.options.length >= 2 &&
  Number.isInteger(question.correctAnswer) &&
  question.correctAnswer >= 0 && question.correctAnswer < question.options.length &&
  question.sourceRecord
), 'Mapped questions must retain their prompts, valid answers, and original source records.');

function createState(storageValues = new Map()) {
  let failWrites = false;
  const localStorage = {
    getItem: key => storageValues.has(key) ? storageValues.get(key) : null,
    setItem: (key, value) => {
      if (failWrites) throw new Error('Storage unavailable');
      storageValues.set(key, String(value));
    },
    removeItem: key => storageValues.delete(key)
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
  vm.runInContext(fs.readFileSync(path.join(root, 'js', 'state.js'), 'utf8'), context);
  return {
    state: context.window.GameState,
    storageValues,
    failWrites: value => { failWrites = value; }
  };
}

const first = createState();
assert(first.state.data.achievements.progress.languagesPlayed instanceof Set,
  'A fresh save must initialize its persisted language set.');
const coinsBefore = first.state.data.player.coins;
const xpBefore = first.state.data.player.xp;
assert.strictEqual(first.state.setPlayerName('  Neon Operative  ').success, true);
assert.strictEqual(first.state.setPlayerAvatar('🤖').success, true);
assert.strictEqual(first.state.setPlayerName('   ').reason, 'invalid-name');
assert.strictEqual(first.state.setPlayerName('N'.repeat(25)).reason, 'invalid-name');
assert.strictEqual(first.state.setPlayerAvatar('🔒').reason, 'avatar-not-unlocked');

const savedAttempt = first.state.recordPracticeAnswer('javascript_lvl_1', true);
assert.strictEqual(savedAttempt.success, true);
assert.strictEqual(savedAttempt.progress.attempts, 1);
assert.strictEqual(savedAttempt.progress.correctAttempts, 1);
assert.strictEqual(first.state.data.player.coins, coinsBefore, 'MCQ practice must not grant coins.');
assert.strictEqual(first.state.data.player.xp, xpBefore, 'MCQ practice must not grant XP.');

const reloaded = createState(first.storageValues);
assert.strictEqual(reloaded.state.data.player.username, 'Neon Operative');
assert.strictEqual(reloaded.state.data.player.avatar, '🤖');
assert.strictEqual(reloaded.state.data.customization.activeAvatar, '🤖');
assert.strictEqual(reloaded.state.data.practiceProgress.questions.javascript_lvl_1.attempts, 1);

const freshProgress = createState();
freshProgress.state.recordLevelCompletion('javascript', 'javascript_lvl_1', 1, 100);
assert(freshProgress.state.data.achievements.progress.languagesPlayed.has('javascript'));
assert.strictEqual(freshProgress.state.getPlayerProfileStats().languagesPlayed, 1,
  'Profile language statistics must reflect completed campaign progress.');

reloaded.failWrites(true);
assert.strictEqual(reloaded.state.setPlayerName('Unsaved').reason, 'save-failed');
assert.strictEqual(reloaded.state.data.player.username, 'Neon Operative', 'Failed profile writes must roll back.');
assert.strictEqual(reloaded.state.recordPracticeAnswer('javascript_lvl_1', false).reason, 'save-failed');
assert.strictEqual(reloaded.state.data.practiceProgress.questions.javascript_lvl_1.attempts, 1,
  'Failed practice writes must not change in-memory progress.');

console.log('Practice/Profile checks passed: 727 mapped question screens, persistent answers and identity, validation, and failed-save rollback.');

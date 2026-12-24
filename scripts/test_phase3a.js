const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const languages = ['javascript', 'python', 'c', 'java', 'html', 'cpp', 'csharp', 'go', 'ruby', 'swift'];
const storageKey = 'GLITCH_RUNNER_DATA_V1';
const stateSource = fs.readFileSync(path.join(root, 'js', 'state.js'), 'utf8');

function createContext(initialSave) {
  const values = new Map(initialSave ? [[storageKey, JSON.stringify(initialSave)]] : []);
  const localStorage = {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key)
  };
  const context = {
    window: { location: { reload() {} } },
    localStorage,
    console: { warn() {}, error() {} },
    Date,
    Set,
    Math,
    JSON,
    performance: { now: () => 0 }
  };
  vm.createContext(context);
  vm.runInContext(stateSource, context);
  languages.forEach(language => {
    vm.runInContext(
      fs.readFileSync(path.join(root, 'js', 'curriculum', `${language}.js`), 'utf8'),
      context
    );
  });
  vm.runInContext(fs.readFileSync(path.join(root, 'js', 'levels.js'), 'utf8'), context);
  vm.runInContext(fs.readFileSync(path.join(root, 'js', 'learning', 'sampleCurriculum.js'), 'utf8'), context);
  vm.runInContext(fs.readFileSync(path.join(root, 'js', 'learning', 'curriculumManager.js'), 'utf8'), context);
  return { context, values, state: context.window.GameState };
}

function test(name, fn) {
  fn();
  console.log(`PASS ${name}`);
}

function createMission(id) {
  return {
    challengeId: id,
    providerId: 'test-fixture',
    providerChallengeId: id,
    title: `Fixture ${id}`,
    description: 'A schema validation fixture.',
    language: 'python',
    topicId: 'fixture-topic',
    difficulty: 'beginner',
    tags: ['fixture'],
    examples: [{ input: [1], output: 1 }],
    constraints: [],
    starterCode: 'def solution(value): return value',
    entryFunction: 'solution',
    visibleTestCases: [{ input: [1], expected: 1, description: 'Returns input' }],
    hiddenTestCaseReference: null,
    validationMethod: 'fixture',
    hints: ['Return the supplied value.'],
    explanation: 'A fixture used to exercise pagination.',
    sourceUrl: null,
    license: 'TEST-FIXTURE',
    attribution: 'Phase 3A test',
    createdAt: '2026-12-02T00:00:00.000Z',
    updatedAt: '2026-12-02T00:00:00.000Z',
    rewards: { xp: 1, coins: 1 }
  };
}

test('legacy Practice bank contains all 727 original MCQ screens with unique stable IDs', () => {
  const { context } = createContext();
  const curriculumBefore = JSON.stringify(context.window.CURRICULUM_DATA);
  vm.runInContext(fs.readFileSync(path.join(root, 'js', 'learning', 'practiceManager.js'), 'utf8'), context);
  const practice = vm.runInContext('new PracticeManager()', context);
  const questions = practice.buildQuestionBank();
  const regular = questions.filter(question => !question.isBossPhase);
  const phases = questions.filter(question => question.isBossPhase);

  assert.strictEqual(regular.length, 377);
  assert.strictEqual(phases.length, 350);
  assert.strictEqual(questions.length, 727);
  assert.strictEqual(new Set(questions.map(question => question.id)).size, questions.length);
  assert.strictEqual(JSON.stringify(context.window.CURRICULUM_DATA), curriculumBefore);
});

test('normalized missions paginate beyond the legacy 51-level boundary', () => {
  const { context } = createContext();
  const extraMissions = Array.from({ length: 65 }, (_, index) => createMission(`python-fixture-${index + 1}`));
  context.window.Curriculum.registerCurriculum({
    languageId: 'python',
    stages: [{
      id: 'fixture-stage',
      title: 'Fixture Stage',
      topics: [{
        id: 'fixture-topic',
        title: 'Fixture Topic',
        difficulty: 'beginner',
        missions: extraMissions
      }]
    }]
  });

  const first = context.window.Curriculum.getMissionPage('python', 'fixture-topic', { pageSize: 50 });
  const second = context.window.Curriculum.getMissionPage('python', 'fixture-topic', {
    cursor: first.nextCursor,
    pageSize: 50
  });
  assert.strictEqual(first.items.length, 50);
  assert.strictEqual(first.total, 65);
  assert.strictEqual(first.hasMore, true);
  assert.strictEqual(second.items.length, 15);
  assert.strictEqual(second.hasMore, false);
});

test('the sample campaign mission schema is valid and returns incremental pages', () => {
  const { context } = createContext();
  const curriculum = context.window.Curriculum;
  const topic = curriculum.getTopic('javascript', 'functions');
  assert.strictEqual(topic.missionCount, 2);
  const firstPage = curriculum.getMissionPage('javascript', 'functions', { pageSize: 1 });
  const secondPage = curriculum.getMissionPage('javascript', 'functions', {
    cursor: firstPage.nextCursor,
    pageSize: 1
  });
  assert.strictEqual(firstPage.items[0].validationMethod, 'javascript-worker-tests');
  assert.strictEqual(firstPage.items[0].providerId, 'curated-seed');
  assert.strictEqual(firstPage.items.length, 1);
  assert.strictEqual(secondPage.items.length, 1);
  assert.notStrictEqual(firstPage.items[0].challengeId, secondPage.items[0].challengeId);
  assert.strictEqual(curriculum.validateChallenge(firstPage.items[0]), null);
});

test('learning completion awards once, tracks topic mastery, and survives reload', () => {
  const legacySave = {
    player: { username: 'Preserved Pilot', coins: 875, totalScore: 125 },
    worlds: { javascript: { completedLevels: { javascript_lvl_1: 2 }, starsEarned: 2 } },
    achievements: { unlocked: ['first_glitch'], progress: { languagesPlayed: ['javascript'] } }
  };
  const first = createContext(legacySave);
  const challenge = first.context.window.Curriculum.getMission(
    'js-beginner-functions-double-signal'
  );
  const coinsBefore = first.state.data.player.coins;
  const scoreBefore = first.state.data.player.totalScore;

  const completion = first.state.recordLearningMissionResult(challenge, true, 300);
  assert.strictEqual(completion.success, true);
  assert.strictEqual(completion.isFirstCompletion, true);
  assert.deepStrictEqual({ ...completion.rewards }, { xp: 40, coins: 15 });
  assert.strictEqual(first.state.data.player.coins, coinsBefore + 15);
  assert.strictEqual(first.state.data.player.totalScore, scoreBefore + 300);
  assert.strictEqual(first.state.data.learningProgress.topics['javascript:functions'].status, 'attempted');

  const replay = first.state.recordLearningMissionResult(challenge, true, 400);
  assert.strictEqual(replay.isFirstCompletion, false);
  assert.deepStrictEqual({ ...replay.rewards }, { xp: 0, coins: 0 });
  assert.strictEqual(replay.scoreAdded, 100);
  assert.strictEqual(first.state.data.learningProgress.missions[challenge.challengeId].status, 'mastered');
  assert.strictEqual(first.state.data.player.coins, coinsBefore + 15);

  const secondChallenge = first.context.window.Curriculum.getMission(
    'js-beginner-functions-clamp-shields'
  );
  first.state.recordLearningMissionResult(secondChallenge, true, 300);
  first.state.recordLearningMissionResult(secondChallenge, true, 300);
  assert.strictEqual(first.state.data.learningProgress.topics['javascript:functions'].status, 'mastered');

  const reloaded = createContext(JSON.parse(first.values.get(storageKey)));
  assert.strictEqual(reloaded.state.data.player.username, 'Preserved Pilot');
  assert.strictEqual(reloaded.state.data.player.coins, coinsBefore + 35);
  assert.strictEqual(reloaded.state.data.worlds.javascript.completedLevels.javascript_lvl_1, 2);
  assert.strictEqual(Array.from(reloaded.state.data.achievements.unlocked).join(','), 'first_glitch');
  assert.strictEqual(
    reloaded.state.data.learningProgress.missions[challenge.challengeId].mastered,
    true
  );
});

test('failed mission attempts persist without awarding rewards', () => {
  const { state, context } = createContext();
  const challenge = context.window.Curriculum.getMission('js-beginner-functions-double-signal');
  const coinsBefore = state.data.player.coins;
  const xpBefore = state.data.player.xp;
  const result = state.recordLearningMissionResult(challenge, false, 0);

  assert.strictEqual(result.success, true);
  assert.strictEqual(result.isFirstCompletion, false);
  assert.strictEqual(state.data.player.coins, coinsBefore);
  assert.strictEqual(state.data.player.xp, xpBefore);
  assert.strictEqual(state.data.learningProgress.missions[challenge.challengeId].attempts, 1);
  assert.strictEqual(state.data.learningProgress.missions[challenge.challengeId].status, 'attempted');
});

test('practice answers persist separately and do not award campaign rewards', () => {
  const { state, values } = createContext();
  const coinsBefore = state.data.player.coins;
  const answer = state.recordPracticeAnswer('javascript_lvl_1', false);
  assert.strictEqual(answer.success, true);
  assert.strictEqual(state.data.player.coins, coinsBefore);
  assert.strictEqual(state.data.practiceProgress.questions.javascript_lvl_1.attempts, 1);

  const reloaded = createContext(JSON.parse(values.get(storageKey)));
  assert.strictEqual(reloaded.state.data.practiceProgress.questions.javascript_lvl_1.lastCorrect, false);
  assert.strictEqual(reloaded.state.data.player.coins, coinsBefore);
});

test('mission code produces the expected outputs in the execution test runner', () => {
  const { context } = createContext();
  vm.runInContext(fs.readFileSync(path.join(root, 'js', 'editor', 'testRunner.js'), 'utf8'), context);
  const challenge = context.window.Curriculum.getMission('js-beginner-functions-double-signal');
  const outcome = context.window.TestCaseRunner.runTestsSync(
    'function solution(power) { return power * 2; }',
    challenge.visibleTestCases,
    challenge.entryFunction
  );
  assert.strictEqual(outcome.allPassed, true);
  assert.strictEqual(outcome.results.length, 3);
});

console.log('All Phase 3A tests passed.');

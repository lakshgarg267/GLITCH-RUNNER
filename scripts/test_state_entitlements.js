const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const stateSource = fs.readFileSync(path.join(__dirname, '..', 'js', 'state.js'), 'utf8');
const storageKey = 'GLITCH_RUNNER_DATA_V1';
const premiumLanguages = ['cpp', 'csharp', 'go', 'ruby', 'swift'];
const freeLanguages = ['javascript', 'python', 'c', 'java', 'html'];

function createState(initialStorage = {}) {
  const values = new Map(Object.entries(initialStorage));
  const logs = [];
  const localStorage = {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key)
  };
  const context = {
    window: { location: { reload() {} } },
    localStorage,
    console: {
      warn: (...args) => logs.push(['warn', ...args]),
      error: (...args) => logs.push(['error', ...args])
    },
    Date,
    Set,
    Math,
    JSON
  };
  vm.createContext(context);
  vm.runInContext(stateSource, context);
  return { state: context.window.GameState, values, logs, context };
}

function test(name, fn) {
  fn();
  console.log(`PASS ${name}`);
}

test('fresh state initializes a usable Set and preserves default data', () => {
  const { state } = createState();
  assert.strictEqual(Object.prototype.toString.call(state.data.achievements.progress.languagesPlayed), '[object Set]');
  assert.strictEqual(state.data.player.coins, 120);
  assert.strictEqual(state.data.worlds.javascript.unlocked, true);
});

test('legacy saves migrate additively and retain permanent premium unlocks', () => {
  const saved = {
    player: { username: 'SavedHunter', coins: 875, xp: 42, levelsCompleted: 8 },
    worlds: {
      python: { completedLevels: { python_lvl_1: 3 }, starsEarned: 3 },
      cpp: { unlocked: true, completedLevels: { cpp_lvl_2: 2 }, starsEarned: 2 }
    },
    achievements: {
      unlocked: ['first_glitch'],
      progress: { languagesPlayed: ['javascript', 'cpp'], bugsFixed: 1 }
    },
    settings: { soundEnabled: false }
  };
  const { state } = createState({ [storageKey]: JSON.stringify(saved) });

  assert.strictEqual(state.data.player.username, 'SavedHunter');
  assert.strictEqual(state.data.player.coins, 875);
  assert.strictEqual(JSON.stringify(state.data.worlds.python.completedLevels), '{"python_lvl_1":3}');
  assert.strictEqual(state.data.worlds.cpp.completedLevels.cpp_lvl_2, 2);
  assert.strictEqual(state.data.worlds.cpp.unlockPrice, 10000);
  assert.strictEqual(state.data.entitlements.permanentLanguageUnlocks.cpp, true);
  assert.strictEqual(state.isLanguageAccessible('cpp'), true);
  assert.strictEqual(state.data.settings.soundEnabled, false);
  assert.strictEqual(state.data.achievements.unlocked[0], 'first_glitch');
});

test('languagesPlayed remains a Set after saving and reloading', () => {
  const first = createState();
  first.state.data.achievements.progress.languagesPlayed.add('go');
  first.state.save();

  const second = createState({ [storageKey]: first.values.get(storageKey) });
  const languagesPlayed = second.state.data.achievements.progress.languagesPlayed;
  assert.strictEqual(Object.prototype.toString.call(languagesPlayed), '[object Set]');
  assert.strictEqual(languagesPlayed.has('go'), true);
});

test('free languages are accessible and premium languages start locked', () => {
  const { state } = createState();
  freeLanguages.forEach(language => assert.strictEqual(state.isLanguageAccessible(language), true));
  premiumLanguages.forEach(language => {
    assert.strictEqual(state.isLanguageAccessible(language), false);
    assert.strictEqual(state.data.entitlements.permanentLanguageUnlocks[language], false);
  });
});

test('coin unlock permanently grants only the purchased language', () => {
  const { state } = createState();
  state.data.player.coins = 25000;
  const result = state.unlockPremiumLanguage('csharp');

  assert.strictEqual(result.success, true);
  assert.strictEqual(result.price, 20000);
  assert.strictEqual(state.isLanguageAccessible('csharp'), true);
  assert.strictEqual(state.data.entitlements.permanentLanguageUnlocks.csharp, true);
  assert.strictEqual(state.isLanguageAccessible('cpp'), false);
});

test('premium language prices are centralized and match the required schedule', () => {
  const { state, context } = createState();
  const expectedPrices = { cpp: 10000, csharp: 20000, go: 30000, ruby: 40000, swift: 50000 };

  assert.deepStrictEqual({ ...context.window.PREMIUM_LANGUAGE_PRICES }, expectedPrices);
  premiumLanguages.forEach(language => {
    assert.ok(context.window.PREMIUM_LANGUAGE_PRICES[language] >= 1000);
    assert.strictEqual(state.data.worlds[language].unlockPrice, context.window.PREMIUM_LANGUAGE_PRICES[language]);
  });
});

test('insufficient balance reports the shortfall without changing coins or access', () => {
  const { state } = createState();
  const coinsBefore = state.data.player.coins;
  const result = state.unlockPremiumLanguage('cpp');

  assert.strictEqual(result.success, false);
  assert.strictEqual(result.reason, 'insufficient-coins');
  assert.strictEqual(result.price, 10000);
  assert.strictEqual(result.shortfall, 10000 - coinsBefore);
  assert.strictEqual(state.data.player.coins, coinsBefore);
  assert.strictEqual(state.isLanguageAccessible('cpp'), false);
});

test('failed coin-unlock persistence rolls back the purchase', () => {
  const { state, context } = createState();
  state.data.player.coins = 20000;
  context.localStorage.setItem = () => {
    throw new Error('storage unavailable');
  };

  const result = state.unlockPremiumLanguage('cpp');
  assert.strictEqual(result.success, false);
  assert.strictEqual(result.reason, 'save-failed');
  assert.strictEqual(state.data.player.coins, 20000);
  assert.strictEqual(state.data.entitlements.permanentLanguageUnlocks.cpp, false);
  assert.strictEqual(state.data.worlds.cpp.unlocked, false);
});

test('purchase deducts the exact price once and remains unlocked after reload', () => {
  const first = createState();
  first.state.data.player.coins = 20000;
  const before = first.state.data.player.coins;
  const result = first.state.unlockPremiumLanguage('cpp');
  assert.strictEqual(result.success, true);
  assert.strictEqual(result.price, 10000);
  assert.strictEqual(first.state.data.player.coins, before - 10000);

  const afterFirstPurchase = first.state.data.player.coins;
  const repeated = first.state.unlockPremiumLanguage('cpp');
  assert.strictEqual(repeated.success, true);
  assert.strictEqual(repeated.alreadyUnlocked, true);
  assert.strictEqual(first.state.data.player.coins, afterFirstPurchase);

  const reloaded = createState({ [storageKey]: first.values.get(storageKey) });
  assert.strictEqual(reloaded.state.data.player.coins, afterFirstPurchase);
  assert.strictEqual(reloaded.state.isLanguageAccessible('cpp'), true);
});

test('coin mutations reject invalid amounts and preserve a nonnegative balance', () => {
  const { state } = createState();
  const coinsBefore = state.data.player.coins;

  assert.strictEqual(state.addCoins(-1), false);
  assert.strictEqual(state.addCoins(Number.NaN), false);
  assert.strictEqual(state.spendCoins(-10), false);
  assert.strictEqual(state.spendCoins(Number.POSITIVE_INFINITY), false);
  assert.strictEqual(state.data.player.coins, coinsBefore);
  assert.ok(state.data.player.coins >= 0);
});

test('daily streak rewards pay once for the current streak day', () => {
  const { state } = createState();
  const balanceBefore = state.data.player.coins;
  const firstClaim = state.claimStreakReward(1);
  const duplicateClaim = state.claimStreakReward(1);
  const wrongDayClaim = state.claimStreakReward(7);

  assert.strictEqual(firstClaim.success, true);
  assert.strictEqual(firstClaim.coins, 20);
  assert.strictEqual(duplicateClaim.success, false);
  assert.strictEqual(wrongDayClaim.success, false);
  assert.strictEqual(state.data.player.coins, balanceBefore + 20);
});

test('daily reward persistence failure rolls back both coins and claim status', () => {
  const { state, context } = createState();
  const balanceBefore = state.data.player.coins;
  const claimedDateBefore = state.data.player.streakClaimedDate;
  context.localStorage.setItem = () => {
    throw new Error('storage unavailable');
  };

  const result = state.claimStreakReward(1);
  assert.strictEqual(result.success, false);
  assert.strictEqual(state.data.player.coins, balanceBefore);
  assert.strictEqual(state.data.player.streakClaimedDate, claimedDateBefore);
});

test('achievement coin rewards are granted only once', () => {
  const { state, context } = createState();
  state.data.player.levelsCompleted = 1;
  vm.runInContext(
    fs.readFileSync(path.join(__dirname, '..', 'js', 'achievements.js'), 'utf8'),
    context
  );
  const balanceBefore = state.data.player.coins;

  context.window.Achievements.checkAll();
  const balanceAfterFirstCheck = state.data.player.coins;
  context.window.Achievements.checkAll();

  assert.strictEqual(balanceAfterFirstCheck, balanceBefore + 50);
  assert.strictEqual(state.data.player.coins, balanceAfterFirstCheck);
  assert.strictEqual(state.data.achievements.unlocked.filter(id => id === 'first_glitch').length, 1);
});

test('active development membership grants all premium languages without spending coins', () => {
  const { state } = createState();
  const coinsBefore = state.data.player.coins;
  const now = Date.now();
  state.setDevelopmentMembership('active', new Date(now + 60000).toISOString());

  premiumLanguages.forEach(language => assert.strictEqual(state.isLanguageAccessible(language, now), true));
  assert.strictEqual(state.getMembershipStatus(now).source, 'development');
  assert.strictEqual(state.data.player.coins, coinsBefore);
});

test('inactive and cancelled memberships grant no premium access', () => {
  const { state } = createState();
  state.setDevelopmentMembership('inactive', null);
  premiumLanguages.forEach(language => assert.strictEqual(state.isLanguageAccessible(language), false));
  state.setDevelopmentMembership('cancelled', null);
  premiumLanguages.forEach(language => assert.strictEqual(state.isLanguageAccessible(language), false));
});

test('membership expiry removes only membership access and leaves coin unlocks and progress intact', () => {
  const { state } = createState();
  state.data.player.coins = 20000;
  state.unlockPremiumLanguage('cpp');
  state.recordLevelCompletion('cpp', 'cpp_lvl_1', 3, 500);
  const progressBefore = JSON.stringify(state.data.worlds.cpp.completedLevels);
  const starsBefore = state.data.player.stars;
  const xpBefore = state.data.player.xp;
  const now = Date.now();
  state.setDevelopmentMembership('active', new Date(now + 60000).toISOString());

  premiumLanguages.forEach(language => assert.strictEqual(state.isLanguageAccessible(language, now), true));
  premiumLanguages.forEach(language => {
    assert.strictEqual(state.isLanguageAccessible(language, now + 60001), language === 'cpp');
  });
  assert.strictEqual(state.getMembershipStatus(now + 60001).status, 'expired');
  assert.strictEqual(state.data.entitlements.permanentLanguageUnlocks.cpp, true);
  assert.strictEqual(JSON.stringify(state.data.worlds.cpp.completedLevels), progressBefore);
  assert.strictEqual(state.data.player.stars, starsBefore);
  assert.strictEqual(state.data.player.xp, xpBefore);
});

test('verified membership state is separate and requires an unexpired verified record', () => {
  const { state } = createState();
  const now = Date.now();
  state.data.entitlements.membership.serverVerified = {
    status: 'active',
    expiresAt: new Date(now + 60000).toISOString(),
    verified: true,
    verifiedAt: new Date(now).toISOString()
  };
  premiumLanguages.forEach(language => assert.strictEqual(state.isLanguageAccessible(language, now), true));
  premiumLanguages.forEach(language => assert.strictEqual(state.isLanguageAccessible(language, now + 60001), false));
  assert.strictEqual(state.getMembershipStatus(now + 60001).status, 'expired');
});

test('replaying a completed level preserves score but does not repeat first-completion rewards', () => {
  const { state } = createState();
  const first = state.recordLevelCompletion('javascript', 'javascript_lvl_1', 2, 500);
  const firstRewards = state.awardFirstCompletionRewards(first, 100, 30);
  const coinsAfterFirst = state.data.player.coins;
  const replay = state.recordLevelCompletion('javascript', 'javascript_lvl_1', 3, 300);
  const replayRewards = state.awardFirstCompletionRewards(replay, 100, 30);

  assert.strictEqual(first.isFirstCompletion, true);
  assert.strictEqual(firstRewards.xp, 100);
  assert.strictEqual(firstRewards.coins, 30);
  assert.strictEqual(replay.isFirstCompletion, false);
  assert.strictEqual(replayRewards.xp, 0);
  assert.strictEqual(replayRewards.coins, 0);
  assert.strictEqual(state.data.player.levelsCompleted, 1);
  assert.strictEqual(state.data.player.totalScore, 800);
  assert.strictEqual(state.data.player.coins, coinsAfterFirst);
  assert.strictEqual(state.data.worlds.javascript.completedLevels.javascript_lvl_1, 3);
});

test('regular and 3D completion flows apply first-clear rewards only once', () => {
  const gameState = createState();
  vm.runInContext(
    fs.readFileSync(path.join(__dirname, '..', 'js', 'gameEngine.js'), 'utf8'),
    gameState.context
  );
  const game = gameState.context.window.Game;
  const regularResults = [];
  game.currentLevel = {
    id: 'javascript_lvl_1',
    worldId: 'javascript',
    mode: 'detective',
    xpReward: 100,
    coinReward: 25
  };
  game.lives = 3;
  game.maxCombo = 1;
  game.startTime = Date.now() - 5000;
  game.showResultOverlay = (...result) => regularResults.push(result);
  game.finishLevel(true);
  const scoreAfterFirstRegularClear = gameState.state.data.player.totalScore;
  const coinsAfterFirstRegularClear = gameState.state.data.player.coins;
  game.finishLevel(true);

  assert.strictEqual(regularResults[0][1], 100);
  assert.strictEqual(regularResults[0][2], 50);
  assert.strictEqual(regularResults[1][1], 0);
  assert.strictEqual(regularResults[1][2], 0);
  assert.strictEqual(gameState.state.data.player.levelsCompleted, 1);
  assert.strictEqual(gameState.state.data.player.coins, coinsAfterFirstRegularClear);
  assert.ok(gameState.state.data.player.totalScore > scoreAfterFirstRegularClear);

  const runnerState = createState();
  runnerState.context.RunnerControls = class {};
  runnerState.context.CodeBridge = class {};
  runnerState.context.RunnerUI = class {};
  vm.runInContext(
    fs.readFileSync(path.join(__dirname, '..', 'js', 'runner3d', 'runnerEngine.js'), 'utf8'),
    runnerState.context
  );
  const runner = runnerState.context.window.CodeRunner3D;
  const runnerResults = [];
  runner.currentLevel = { id: 'javascript_lvl_1', worldId: 'javascript' };
  runner.worldConfig = { id: 'javascript' };
  runner.lives = 3;
  runner.combo = 1;
  runner.distance = 100;
  runner.coinsCollected = 0;
  runner.startTime = Date.now() - 5000;
  runner.ui = { showVictory: result => runnerResults.push(result) };
  runner.finishLevel();
  const runnerCoinsAfterFirstClear = runnerState.state.data.player.coins;
  runner.finishLevel();

  assert.strictEqual(runnerResults[0].xp, 180);
  assert.strictEqual(runnerResults[0].coins, 35);
  assert.strictEqual(runnerResults[1].xp, 0);
  assert.strictEqual(runnerResults[1].coins, 0);
  assert.strictEqual(runnerState.state.data.player.levelsCompleted, 1);
  assert.strictEqual(runnerState.state.data.player.coins, runnerCoinsAfterFirstClear);
});

test('malformed partial saves fall back safely while retaining valid fields', () => {
  const partial = {
    player: { username: 'PartialHunter', coins: 'not-a-number', level: 0 },
    worlds: { cpp: { unlocked: 'true', completedLevels: 'invalid' } },
    achievements: { progress: { languagesPlayed: { invalid: true } } },
    entitlements: { membership: { development: { status: 'active', expiresAt: 'not-a-date' } } }
  };
  const { state } = createState({ [storageKey]: JSON.stringify(partial) });

  assert.strictEqual(state.data.player.username, 'PartialHunter');
  assert.strictEqual(state.data.player.coins, 120);
  assert.strictEqual(state.data.player.level, 1);
  assert.strictEqual(Object.keys(state.data.worlds.cpp.completedLevels).length, 0);
  assert.strictEqual(state.isLanguageAccessible('cpp'), false);
  assert.strictEqual(Object.prototype.toString.call(state.data.achievements.progress.languagesPlayed), '[object Set]');
});

test('unparseable save data is backed up and does not crash initialization', () => {
  const raw = '{malformed save';
  const { state, values } = createState({ [storageKey]: raw });

  assert.strictEqual(state.data.player.coins, 120);
  assert.strictEqual(values.get(`${storageKey}_MALFORMED_BACKUP`), raw);
  assert.ok(JSON.parse(values.get(storageKey)));
});

console.log('All state and entitlement tests passed.');

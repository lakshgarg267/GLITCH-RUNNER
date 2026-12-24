const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const stateSource = fs.readFileSync(path.join(__dirname, '..', 'js', 'state.js'), 'utf8');
const appSource = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');
const achievementsSource = fs.readFileSync(path.join(__dirname, '..', 'js', 'achievements.js'), 'utf8');
const storageKey = 'GLITCH_RUNNER_DATA_V1';
const languages = [
  { id: 'javascript', name: 'JavaScript', icon: '🟡', tier: 'free' },
  { id: 'python', name: 'Python', icon: '🐍', tier: 'free' },
  { id: 'c', name: 'C Language', icon: '⚡', tier: 'free' },
  { id: 'java', name: 'Java', icon: '☕', tier: 'free' },
  { id: 'html', name: 'HTML & Web', icon: '🌐', tier: 'free' },
  { id: 'cpp', name: 'C++', icon: '🛡️', tier: 'premium' },
  { id: 'csharp', name: 'C#', icon: '🎮', tier: 'premium' },
  { id: 'go', name: 'Go', icon: '🚀', tier: 'premium' },
  { id: 'ruby', name: 'Ruby', icon: '💎', tier: 'premium' },
  { id: 'swift', name: 'Swift', icon: '🍎', tier: 'premium' }
];

function createState(initialStorage = {}) {
  const values = new Map(Object.entries(initialStorage));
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
    JSON
  };
  vm.createContext(context);
  vm.runInContext(stateSource, context);
  return { state: context.window.GameState, values, context };
}

function test(name, fn) {
  fn();
  console.log(`PASS ${name}`);
}

test('profile display name and owned avatar persist after reload', () => {
  const first = createState();
  first.state.data.customization.unlockedAvatars.push('🥷');
  assert.strictEqual(first.state.setPlayerName('  Neon Operative  ').success, true);
  assert.strictEqual(first.state.setPlayerAvatar('🥷').success, true);

  const reloaded = createState({ [storageKey]: first.values.get(storageKey) });
  assert.strictEqual(reloaded.state.data.player.username, 'Neon Operative');
  assert.strictEqual(reloaded.state.data.player.avatar, '🥷');
  assert.strictEqual(reloaded.state.data.customization.activeAvatar, '🥷');
});

test('profile validation rejects invalid values without changing saved identity', () => {
  const { state } = createState();
  const originalName = state.data.player.username;
  const originalAvatar = state.data.player.avatar;
  assert.strictEqual(state.setPlayerName('   ').success, false);
  assert.strictEqual(state.setPlayerName('A'.repeat(25)).success, false);
  assert.strictEqual(state.setPlayerName('Bad\u0000Name').success, false);
  assert.strictEqual(state.setPlayerAvatar('🔒').success, false);
  assert.strictEqual(state.data.player.username, originalName);
  assert.strictEqual(state.data.player.avatar, originalAvatar);
});

test('legacy profile and unrelated progress migrate without loss', () => {
  const legacy = {
    player: { username: 'LegacyHunter', avatar: '🤖', coins: 987, levelsCompleted: 4, totalScore: 1234 },
    inventory: { hints: 7 },
    worlds: { python: { completedLevels: { python_lvl_1: 2 }, starsEarned: 2 } },
    customization: {
      activeAvatar: '🤖',
      unlockedAvatars: ['⚡', '🤖'],
      activeTheme: 'neon-city',
      unlockedThemes: ['cyber-hacker', 'neon-city']
    },
    achievements: { unlocked: ['first_glitch'], progress: { languagesPlayed: ['python'] } },
    entitlements: {
      permanentLanguageUnlocks: { cpp: true },
      membership: { development: { status: 'inactive', expiresAt: null } }
    }
  };
  const { state } = createState({ [storageKey]: JSON.stringify(legacy) });

  assert.strictEqual(state.data.player.username, 'LegacyHunter');
  assert.strictEqual(state.data.player.avatar, '🤖');
  assert.strictEqual(state.data.player.coins, 987);
  assert.strictEqual(state.data.player.levelsCompleted, 4);
  assert.strictEqual(state.data.player.totalScore, 1234);
  assert.strictEqual(state.data.inventory.hints, 7);
  assert.strictEqual(state.data.worlds.python.completedLevels.python_lvl_1, 2);
  assert.strictEqual(state.data.customization.activeTheme, 'neon-city');
  assert.strictEqual(state.data.entitlements.permanentLanguageUnlocks.cpp, true);
  assert.deepStrictEqual(Array.from(state.data.achievements.progress.languagesPlayed), ['python']);
});

test('profile statistics reflect saved player state rather than placeholders', () => {
  const { state } = createState();
  state.data.player.level = 3;
  state.data.player.xp = 120;
  state.data.player.coins = 654;
  state.data.player.levelsCompleted = 2;
  state.data.player.totalScore = 9876;
  state.data.player.stars = 5;
  state.data.achievements.progress.languagesPlayed.add('javascript');
  state.data.achievements.progress.languagesPlayed.add('python');
  state.data.achievements.progress.languagesPlayed.add('not-a-language');
  state.data.entitlements.permanentLanguageUnlocks.cpp = true;
  state.data.entitlements.permanentLanguageUnlocks.go = true;
  state.data.achievements.unlocked = ['first_glitch', 'first_glitch', 'perfect_run'];

  assert.deepStrictEqual(
    { ...state.getPlayerProfileStats() },
    {
      level: 3,
      xp: 120,
      xpForNextLevel: state.getXpForLevel(3),
      xpProgressPercent: Math.round(120 / state.getXpForLevel(3) * 100),
      coins: 654,
      completedLevels: 2,
      totalScore: 9876,
      stars: 5,
      languagesPlayed: 2,
      permanentLanguagesUnlocked: 2,
      achievementsUnlocked: 2
    }
  );
});

test('profile language dashboard renders all ten real language progress records', () => {
  const { state, context } = createState();
  state.recordLevelCompletion('javascript', 'javascript_lvl_1', 2, 500);
  state.recordLevelCompletion('javascript', 'javascript_lvl_2', 3, 600);
  state.recordLevelCompletion('cpp', 'cpp_lvl_1', 1, 300);
  state.data.entitlements.permanentLanguageUnlocks.cpp = true;
  state.setDevelopmentMembership('active', new Date(Date.now() + 60000).toISOString());

  const elements = new Map();
  const getElementById = id => {
    if (!elements.has(id)) elements.set(id, { textContent: '', innerHTML: '', value: '', style: {} });
    return elements.get(id);
  };
  context.document = { activeElement: null, getElementById };
  context.window.WORLDS_CONFIG = languages;
  context.window.STORE_CATALOG = {
    avatars: [{ id: '⚡', name: 'Cyber Hunter', icon: '⚡' }]
  };
  context.window.Achievements = {
    renderCollection: id => { getElementById(id).innerHTML = 'rendered'; }
  };
  context.window.addEventListener = () => {};
  vm.runInContext(appSource, context);
  const app = vm.runInContext('Object.create(AppController.prototype)', context);
  app.renderProfile();

  const progressHtml = getElementById('profile-languages-list').innerHTML;
  languages.forEach(language => assert.ok(progressHtml.includes(language.name.replace(/&/g, '&amp;'))));
  assert.ok(progressHtml.includes('2/51 (4%)'));
  assert.ok(progressHtml.includes('1/51 (2%)'));
  assert.ok(progressHtml.includes('PERMANENTLY UNLOCKED'));
  assert.ok(progressHtml.includes('MEMBERSHIP ACCESS'));
  assert.strictEqual(getElementById('profile-languages-played').textContent, '2');
  assert.strictEqual(getElementById('profile-permanent-unlocks').textContent, '1');
  assert.strictEqual(getElementById('profile-premium-languages').innerHTML.split('membership-language-chip').length - 1, 5);
  assert.ok(getElementById('profile-membership-source').textContent.includes('TESTING ONLY'));
});

test('opening the achievement collection does not award coins or unlocks', () => {
  const { state, context } = createState();
  state.data.player.levelsCompleted = 1;
  const elements = new Map();
  const getElementById = id => {
    if (!elements.has(id)) {
      elements.set(id, { innerHTML: '', classList: { add() {} } });
    }
    return elements.get(id);
  };
  context.document = { getElementById };
  vm.runInContext(achievementsSource, context);
  const coinsBefore = state.data.player.coins;

  context.window.Achievements.openModal();
  assert.strictEqual(state.data.player.coins, coinsBefore);
  assert.strictEqual(state.data.achievements.unlocked.length, 0);
  assert.ok(getElementById('achievements-grid-list').innerHTML.includes('First Glitch'));
});

console.log('All profile dashboard tests passed.');

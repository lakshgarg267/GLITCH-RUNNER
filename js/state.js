/**
 * GLITCH RUNNER - STATE & SAVE MANAGEMENT SYSTEM
 * Handles localStorage persistence, player progression, economy, and event bus.
 */

const STORAGE_KEY = 'GLITCH_RUNNER_DATA_V1';
const MALFORMED_SAVE_BACKUP_KEY = `${STORAGE_KEY}_MALFORMED_BACKUP`;
const FREE_LANGUAGE_IDS = ['javascript', 'python', 'c', 'java', 'html'];
const PREMIUM_LANGUAGE_IDS = ['cpp', 'csharp', 'go', 'ruby', 'swift'];
const PREMIUM_LANGUAGE_PRICES = Object.freeze({
  cpp: 10000,
  csharp: 20000,
  go: 30000,
  ruby: 40000,
  swift: 50000
});
const MEMBERSHIP_STATUSES = ['active', 'inactive', 'cancelled', 'expired'];
window.PREMIUM_LANGUAGE_PRICES = PREMIUM_LANGUAGE_PRICES;

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function createDefaultState() {
  const worlds = {};
  Object.keys(DEFAULT_STATE.worlds).forEach(languageId => {
    const world = DEFAULT_STATE.worlds[languageId];
    worlds[languageId] = {
      ...world,
      ...(PREMIUM_LANGUAGE_PRICES[languageId]
        ? { unlockPrice: PREMIUM_LANGUAGE_PRICES[languageId] }
        : {}),
      completedLevels: { ...world.completedLevels }
    };
  });
  return {
    ...DEFAULT_STATE,
    player: { ...DEFAULT_STATE.player },
    inventory: { ...DEFAULT_STATE.inventory },
    worlds,
    customization: {
      ...DEFAULT_STATE.customization,
      unlockedThemes: DEFAULT_STATE.customization.unlockedThemes.slice(),
      unlockedAvatars: DEFAULT_STATE.customization.unlockedAvatars.slice()
    },
    achievements: {
      unlocked: [],
      progress: {
        ...DEFAULT_STATE.achievements.progress,
        languagesPlayed: new Set()
      }
    },
    daily: { ...DEFAULT_STATE.daily },
    entitlements: {
      permanentLanguageUnlocks: {
        ...DEFAULT_STATE.entitlements.permanentLanguageUnlocks
      },
      membership: {
        development: { ...DEFAULT_STATE.entitlements.membership.development },
        serverVerified: { ...DEFAULT_STATE.entitlements.membership.serverVerified }
      }
    },
    settings: { ...DEFAULT_STATE.settings }
  };
}

function validDateString(value) {
  if (typeof value !== 'string' || value.trim() === '') return null;
  return Number.isNaN(Date.parse(value)) ? null : value;
}

function safeNumber(value, fallback, min = 0) {
  const number = Number(value);
  return Number.isFinite(number) && number >= min ? number : fallback;
}

const DEFAULT_STATE = {
  player: {
    username: 'CodeHunter',
    avatar: '⚡',
    level: 1,
    xp: 0,
    coins: 120,
    stars: 0,
    totalScore: 0,
    levelsCompleted: 0,
    totalCorrect: 0,
    totalAttempts: 0,
    currentStreak: 1,
    lastActiveDate: new Date().toISOString().split('T')[0],
    streakClaimedDate: null,
    rank: 'BEGINNER'
  },
  inventory: {
    hints: 3,
    timeBoosts: 2,
    extraLives: 2,
    shields: 1
  },
  worlds: {
    // 5 Free Worlds
    javascript: { unlocked: true, completedLevels: {}, starsEarned: 0, bossDefeated: false },
    python:     { unlocked: true, completedLevels: {}, starsEarned: 0, bossDefeated: false },
    c:          { unlocked: true, completedLevels: {}, starsEarned: 0, bossDefeated: false },
    java:       { unlocked: true, completedLevels: {}, starsEarned: 0, bossDefeated: false },
    html:       { unlocked: true, completedLevels: {}, starsEarned: 0, bossDefeated: false },
    // 5 Premium Worlds (Unlocked via Coins or Stars)
    cpp:        { unlocked: false, completedLevels: {}, starsEarned: 0, bossDefeated: false },
    csharp:     { unlocked: false, completedLevels: {}, starsEarned: 0, bossDefeated: false },
    go:         { unlocked: false, completedLevels: {}, starsEarned: 0, bossDefeated: false },
    ruby:       { unlocked: false, completedLevels: {}, starsEarned: 0, bossDefeated: false },
    swift:      { unlocked: false, completedLevels: {}, starsEarned: 0, bossDefeated: false }
  },
  customization: {
    activeTheme: 'cyber-hacker',
    unlockedThemes: ['cyber-hacker', 'neon-city'],
    activeAvatar: '⚡',
    unlockedAvatars: ['⚡', '🤖', '👾', '💻']
  },
  achievements: {
    unlocked: [],
    progress: {
      bugsFixed: 0,
      timedCompleted: 0,
      bossesDefeated: 0,
      languagesPlayed: new Set(),
      perfectRuns: 0
    }
  },
  daily: {
    lastCompletedDate: null,
    streakDay: 1
  },
  learningProgress: {
    missions: {},
    topics: {}
  },
  practiceProgress: {
    questions: {}
  },
  codingPracticeProgress: {
    questions: {}
  },
  entitlements: {
    permanentLanguageUnlocks: {
      cpp: false,
      csharp: false,
      go: false,
      ruby: false,
      swift: false
    },
    membership: {
      // Local development state is not payment verification; the server slot is reserved for a future trusted response.
      development: { status: 'inactive', expiresAt: null },
      serverVerified: {
        status: 'inactive',
        expiresAt: null,
        verified: false,
        verifiedAt: null
      }
    }
  },
  settings: {
    soundEnabled: true,
    sfxVolume: 0.75,
    musicEnabled: true
  }
};

class StateManager {
  constructor() {
    this.listeners = {};
    this.unrecoverableSavedData = null;
    this.data = this.load();
    this.checkDailyStreak();
  }

  // Pub/Sub Event System
  on(event, callback) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(callback);
  }

  emit(event, payload) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(cb => {
        try { cb(payload); } catch(err) { console.error('Event error:', err); }
      });
    }
  }

  // Load from LocalStorage with migration/fallback
  load() {
    let saved;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      console.warn('Could not read saved game state. Initializing default state.', e);
      return createDefaultState();
    }

    if (!saved) return createDefaultState();

    let parsed;
    try {
      parsed = JSON.parse(saved);
    } catch (e) {
      console.warn('Saved game data is malformed. Preserving a recovery copy.', e);
      if (!this.preserveMalformedSave(saved)) this.unrecoverableSavedData = saved;
      return createDefaultState();
    }

    if (!isPlainObject(parsed)) {
      console.warn('Saved game data has an invalid root shape. Preserving a recovery copy.');
      if (!this.preserveMalformedSave(saved)) this.unrecoverableSavedData = saved;
      return createDefaultState();
    }

    const defaults = createDefaultState();
    const merged = { ...defaults, ...parsed };
    const player = isPlainObject(parsed.player) ? parsed.player : {};
    merged.player = { ...defaults.player, ...player };
    merged.player.username = typeof player.username === 'string' ? player.username : defaults.player.username;
    merged.player.avatar = typeof player.avatar === 'string' ? player.avatar : defaults.player.avatar;
    merged.player.level = Math.floor(safeNumber(player.level, defaults.player.level, 1));
    ['xp', 'coins', 'stars', 'totalScore', 'levelsCompleted', 'totalCorrect', 'totalAttempts', 'currentStreak']
      .forEach(key => {
        merged.player[key] = safeNumber(player[key], defaults.player[key], key === 'currentStreak' ? 1 : 0);
      });
    const savedCoins = Math.floor(merged.player.coins);
    merged.player.coins = Number.isSafeInteger(savedCoins) ? savedCoins : defaults.player.coins;
    merged.player.lastActiveDate = validDateString(player.lastActiveDate) || defaults.player.lastActiveDate;
    merged.player.streakClaimedDate = validDateString(player.streakClaimedDate);
    merged.player.rank = typeof player.rank === 'string' ? player.rank : defaults.player.rank;

    const inventory = isPlainObject(parsed.inventory) ? parsed.inventory : {};
    merged.inventory = { ...defaults.inventory, ...inventory };
    Object.keys(defaults.inventory).forEach(key => {
      merged.inventory[key] = Math.floor(safeNumber(inventory[key], defaults.inventory[key]));
    });

    const savedWorlds = isPlainObject(parsed.worlds) ? parsed.worlds : {};
    merged.worlds = { ...defaults.worlds, ...savedWorlds };
    Object.keys(defaults.worlds).forEach(languageId => {
      const base = defaults.worlds[languageId];
      const savedWorld = isPlainObject(savedWorlds[languageId]) ? savedWorlds[languageId] : {};
      const completedLevels = isPlainObject(savedWorld.completedLevels) ? savedWorld.completedLevels : {};
      const safeCompletedLevels = {};
      Object.keys(completedLevels).forEach(levelId => {
        const stars = Number(completedLevels[levelId]);
        if (Number.isFinite(stars) && stars >= 0) safeCompletedLevels[levelId] = stars;
      });
      merged.worlds[languageId] = {
        ...base,
        ...savedWorld,
        unlocked: typeof savedWorld.unlocked === 'boolean' ? savedWorld.unlocked : base.unlocked,
        completedLevels: safeCompletedLevels,
        starsEarned: safeNumber(savedWorld.starsEarned, base.starsEarned),
        bossDefeated: typeof savedWorld.bossDefeated === 'boolean' ? savedWorld.bossDefeated : base.bossDefeated,
        unlockPrice: PREMIUM_LANGUAGE_PRICES[languageId] || 0
      };
    });

    const customization = isPlainObject(parsed.customization) ? parsed.customization : {};
    merged.customization = { ...defaults.customization, ...customization };
    merged.customization.activeTheme = typeof customization.activeTheme === 'string'
      ? customization.activeTheme : defaults.customization.activeTheme;
    merged.customization.activeAvatar = typeof customization.activeAvatar === 'string'
      ? customization.activeAvatar : defaults.customization.activeAvatar;
    ['unlockedThemes', 'unlockedAvatars'].forEach(key => {
      merged.customization[key] = Array.isArray(customization[key])
        ? customization[key].filter(value => typeof value === 'string')
        : defaults.customization[key].slice();
    });

    const achievements = isPlainObject(parsed.achievements) ? parsed.achievements : {};
    const savedProgress = isPlainObject(achievements.progress) ? achievements.progress : {};
    const defaultProgress = defaults.achievements.progress;
    const savedLanguages = savedProgress.languagesPlayed instanceof Set
      ? Array.from(savedProgress.languagesPlayed)
      : (Array.isArray(savedProgress.languagesPlayed) ? savedProgress.languagesPlayed : []);
    merged.achievements = {
      ...defaults.achievements,
      ...achievements,
      unlocked: Array.isArray(achievements.unlocked)
        ? achievements.unlocked.filter(value => typeof value === 'string')
        : [],
      progress: { ...defaultProgress, ...savedProgress }
    };
    ['bugsFixed', 'timedCompleted', 'bossesDefeated', 'perfectRuns'].forEach(key => {
      merged.achievements.progress[key] = Math.floor(safeNumber(savedProgress[key], defaultProgress[key]));
    });
    merged.achievements.progress.languagesPlayed = new Set(
      savedLanguages.filter(value => typeof value === 'string')
    );

    const daily = isPlainObject(parsed.daily) ? parsed.daily : {};
    merged.daily = { ...defaults.daily, ...daily };
    merged.daily.lastCompletedDate = validDateString(daily.lastCompletedDate);
    merged.daily.streakDay = Math.floor(safeNumber(daily.streakDay, defaults.daily.streakDay, 1));

    const savedLearningProgress = isPlainObject(parsed.learningProgress) ? parsed.learningProgress : {};
    const savedMissionProgress = isPlainObject(savedLearningProgress.missions)
      ? savedLearningProgress.missions : {};
    const savedTopicProgress = isPlainObject(savedLearningProgress.topics)
      ? savedLearningProgress.topics : {};
    const safeMissionProgress = {};
    Object.keys(savedMissionProgress).forEach(missionId => {
      const progress = savedMissionProgress[missionId];
      if (!isPlainObject(progress)) return;
      safeMissionProgress[missionId] = {
        attempts: Math.floor(safeNumber(progress.attempts, 0)),
        successfulAttempts: Math.floor(safeNumber(progress.successfulAttempts, 0)),
        completed: progress.completed === true,
        mastered: progress.mastered === true,
        bestScore: Math.floor(safeNumber(progress.bestScore, 0)),
        status: ['pending', 'attempted', 'completed', 'mastered'].includes(progress.status)
          ? progress.status : (progress.completed === true ? 'completed' : 'attempted'),
        completedAt: validDateString(progress.completedAt),
        lastAttemptAt: validDateString(progress.lastAttemptAt)
      };
    });
    const safeTopicProgress = {};
    Object.keys(savedTopicProgress).forEach(topicId => {
      const progress = savedTopicProgress[topicId];
      if (!isPlainObject(progress)) return;
      safeTopicProgress[topicId] = {
        attempts: Math.floor(safeNumber(progress.attempts, 0)),
        completedCount: Math.floor(safeNumber(progress.completedCount, 0)),
        masteredCount: Math.floor(safeNumber(progress.masteredCount, 0)),
        totalMissions: Math.floor(safeNumber(progress.totalMissions, 0)),
        status: ['pending', 'attempted', 'completed', 'mastered'].includes(progress.status)
          ? progress.status : 'pending'
      };
    });
    merged.learningProgress = {
      ...defaults.learningProgress,
      missions: safeMissionProgress,
      topics: safeTopicProgress
    };

    const savedPracticeProgress = isPlainObject(parsed.practiceProgress) ? parsed.practiceProgress : {};
    const savedPracticeQuestions = isPlainObject(savedPracticeProgress.questions)
      ? savedPracticeProgress.questions : {};
    const safePracticeQuestions = {};
    Object.keys(savedPracticeQuestions).forEach(questionId => {
      const progress = savedPracticeQuestions[questionId];
      if (!isPlainObject(progress)) return;
      safePracticeQuestions[questionId] = {
        attempts: Math.floor(safeNumber(progress.attempts, 0)),
        correctAttempts: Math.floor(safeNumber(progress.correctAttempts, 0)),
        lastCorrect: typeof progress.lastCorrect === 'boolean' ? progress.lastCorrect : null,
        lastAnsweredAt: validDateString(progress.lastAnsweredAt)
      };
    });
    merged.practiceProgress = {
      ...defaults.practiceProgress,
      questions: safePracticeQuestions
    };

    const savedCodingProgress = isPlainObject(parsed.codingPracticeProgress)
      ? parsed.codingPracticeProgress : {};
    const savedCodingQuestions = isPlainObject(savedCodingProgress.questions)
      ? savedCodingProgress.questions : {};
    const safeCodingQuestions = {};
    Object.keys(savedCodingQuestions).forEach(questionKey => {
      const progress = savedCodingQuestions[questionKey];
      if (!isPlainObject(progress) || typeof progress.language !== 'string' ||
        !Object.prototype.hasOwnProperty.call(merged.worlds, progress.language)) return;
      const attempts = Math.floor(safeNumber(progress.attempts, 0));
      const correctAttempts = Math.min(
        attempts,
        Math.floor(safeNumber(progress.correctAttempts, 0))
      );
      safeCodingQuestions[questionKey] = {
        language: progress.language,
        questionId: typeof progress.questionId === 'string' ? progress.questionId : '',
        attempts,
        correctAttempts,
        solved: progress.solved === true && correctAttempts > 0,
        solvedAt: validDateString(progress.solvedAt),
        lastAttemptAt: validDateString(progress.lastAttemptAt),
        lastVerdict: ['accepted', 'wrong-answer', 'compilation-error', 'runtime-error', 'time-limit', 'provider-error']
          .includes(progress.lastVerdict) ? progress.lastVerdict : 'unknown'
      };
    });
    merged.codingPracticeProgress = {
      ...defaults.codingPracticeProgress,
      questions: safeCodingQuestions
    };

    const settings = isPlainObject(parsed.settings) ? parsed.settings : {};
    merged.settings = { ...defaults.settings, ...settings };
    ['soundEnabled', 'musicEnabled'].forEach(key => {
      merged.settings[key] = typeof settings[key] === 'boolean' ? settings[key] : defaults.settings[key];
    });
    merged.settings.sfxVolume = Math.min(1, safeNumber(settings.sfxVolume, defaults.settings.sfxVolume));

    const savedEntitlements = isPlainObject(parsed.entitlements) ? parsed.entitlements : {};
    const savedPermanent = isPlainObject(savedEntitlements.permanentLanguageUnlocks)
      ? savedEntitlements.permanentLanguageUnlocks : {};
    const savedMembership = isPlainObject(savedEntitlements.membership) ? savedEntitlements.membership : {};
    merged.entitlements = {
      ...defaults.entitlements,
      ...savedEntitlements,
      permanentLanguageUnlocks: {
        ...defaults.entitlements.permanentLanguageUnlocks,
        ...savedPermanent
      },
      membership: {
        ...defaults.entitlements.membership,
        ...savedMembership
      }
    };

    PREMIUM_LANGUAGE_IDS.forEach(languageId => {
      const legacyCoinUnlock = merged.worlds[languageId].unlocked === true;
      merged.entitlements.permanentLanguageUnlocks[languageId] =
        savedPermanent[languageId] === true || legacyCoinUnlock;
      if (merged.entitlements.permanentLanguageUnlocks[languageId]) {
        merged.worlds[languageId].unlocked = true;
      }
    });

    merged.entitlements.membership.development = this.normalizeMembership(
      savedMembership.development,
      false
    );
    merged.entitlements.membership.serverVerified = this.normalizeMembership(
      savedMembership.serverVerified,
      true
    );

    return merged;
  }

  normalizeMembership(value, requiresVerification) {
    const saved = isPlainObject(value) ? value : {};
    const status = MEMBERSHIP_STATUSES.includes(saved.status) ? saved.status : 'inactive';
    const expiresAt = validDateString(saved.expiresAt);
    const verifiedAt = validDateString(saved.verifiedAt);
    let normalizedStatus = status;
    if (status === 'active' && (!expiresAt || Date.parse(expiresAt) <= Date.now())) {
      normalizedStatus = 'expired';
    }

    const result = { ...saved, status: normalizedStatus, expiresAt };
    if (requiresVerification) {
      result.verified = saved.verified === true && !!verifiedAt;
      result.verifiedAt = verifiedAt;
      if (!result.verified && normalizedStatus === 'active') result.status = 'inactive';
    }
    return result;
  }

  preserveMalformedSave(saved) {
    try {
      const existingBackup = localStorage.getItem(MALFORMED_SAVE_BACKUP_KEY);
      if (existingBackup === saved) return true;
      if (existingBackup) return false;
      localStorage.setItem(MALFORMED_SAVE_BACKUP_KEY, saved);
      return true;
    } catch (e) {
      console.error('Could not preserve malformed save data.', e);
      return false;
    }
  }

  // Save to LocalStorage
  save() {
    if (this.unrecoverableSavedData !== null && !this.preserveMalformedSave(this.unrecoverableSavedData)) {
      console.error('Save skipped to avoid overwriting unrecovered local game data.');
      return false;
    }
    this.unrecoverableSavedData = null;
    try {
      const copy = {
        ...this.data,
        achievements: {
          ...this.data.achievements,
          progress: {
            ...this.data.achievements.progress,
            languagesPlayed: Array.from(this.data.achievements.progress.languagesPlayed || [])
          }
        }
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(copy));
      this.emit('state:saved', this.data);
      return true;
    } catch (e) {
      console.error('Error saving state to localStorage', e);
      return false;
    }
  }

  isMembershipRecordActive(record, now, requiresVerification = false) {
    if (!record || record.status !== 'active') return false;
    if (requiresVerification && (record.verified !== true || !record.verifiedAt)) return false;
    const expiry = Date.parse(record.expiresAt);
    return Number.isFinite(expiry) && expiry > now;
  }

  isMembershipActive(now = Date.now()) {
    const membership = this.data.entitlements.membership;
    return this.isMembershipRecordActive(membership.serverVerified, now, true) ||
      this.isMembershipRecordActive(membership.development, now);
  }

  getPlayerProfileStats() {
    const player = this.data.player;
    const knownLanguages = Object.keys(DEFAULT_STATE.worlds);
    const languagesPlayed = this.data.achievements.progress.languagesPlayed;
    const knownLanguagesPlayed = knownLanguages.filter(language => languagesPlayed.has(language)).length;
    const permanentLanguagesUnlocked = PREMIUM_LANGUAGE_IDS.filter(
      language => this.data.entitlements.permanentLanguageUnlocks[language] === true
    ).length;
    const achievementsUnlocked = new Set(this.data.achievements.unlocked).size;
    const xpForNextLevel = this.getXpForLevel(player.level);

    return {
      level: player.level,
      xp: player.xp,
      xpForNextLevel,
      xpProgressPercent: xpForNextLevel > 0
        ? Math.min(100, Math.round((player.xp / xpForNextLevel) * 100))
        : 0,
      coins: player.coins,
      completedLevels: player.levelsCompleted,
      totalScore: player.totalScore,
      stars: player.stars,
      languagesPlayed: knownLanguagesPlayed,
      permanentLanguagesUnlocked,
      achievementsUnlocked
    };
  }

  setPlayerName(value) {
    if (typeof value !== 'string') return { success: false, reason: 'invalid-name' };
    const username = value.trim();
    if (!username || Array.from(username).length > 24 || /[\u0000-\u001f\u007f]/.test(username)) {
      return { success: false, reason: 'invalid-name' };
    }

    const previousUsername = this.data.player.username;
    this.data.player.username = username;
    if (!this.save()) {
      this.data.player.username = previousUsername;
      return { success: false, reason: 'save-failed' };
    }
    this.emit('profile:updated', { username, avatar: this.data.player.avatar });
    return { success: true, username };
  }

  setPlayerAvatar(value) {
    if (typeof value !== 'string' ||
        !this.data.customization.unlockedAvatars.includes(value)) {
      return { success: false, reason: 'avatar-not-unlocked' };
    }

    const previousAvatar = this.data.player.avatar;
    const previousActiveAvatar = this.data.customization.activeAvatar;
    this.data.player.avatar = value;
    this.data.customization.activeAvatar = value;
    if (!this.save()) {
      this.data.player.avatar = previousAvatar;
      this.data.customization.activeAvatar = previousActiveAvatar;
      return { success: false, reason: 'save-failed' };
    }
    this.emit('profile:updated', { username: this.data.player.username, avatar: value });
    return { success: true, avatar: value };
  }

  getMembershipStatus(now = Date.now()) {
    const membership = this.data.entitlements.membership;
    if (this.isMembershipRecordActive(membership.serverVerified, now, true)) {
      return { status: 'active', expiresAt: membership.serverVerified.expiresAt, source: 'server-verified' };
    }
    if (this.isMembershipRecordActive(membership.development, now)) {
      return { status: 'active', expiresAt: membership.development.expiresAt, source: 'development' };
    }
    const developmentStatus = membership.development.status === 'active' &&
      Date.parse(membership.development.expiresAt) <= now
      ? 'expired'
      : membership.development.status;
    if (developmentStatus !== 'inactive') {
      return {
        status: developmentStatus,
        expiresAt: membership.development.expiresAt,
        source: 'development'
      };
    }
    const server = membership.serverVerified;
    if (server.verified && server.status !== 'inactive') {
      const status = server.status === 'active' && Date.parse(server.expiresAt) <= now
        ? 'expired'
        : server.status;
      return { status, expiresAt: server.expiresAt, source: 'server-verified' };
    }
    return {
      status: developmentStatus,
      expiresAt: membership.development.expiresAt,
      source: 'development'
    };
  }

  setDevelopmentMembership(status, expiresAt) {
    if (!MEMBERSHIP_STATUSES.includes(status)) {
      throw new TypeError(`Unsupported development membership status: ${status}`);
    }
    const validExpiry = validDateString(expiresAt);
    if (status === 'active' && !validExpiry) {
      throw new TypeError('An active development membership requires a valid expiry date.');
    }
    const previousMembership = { ...this.data.entitlements.membership.development };
    this.data.entitlements.membership.development = {
      status: status === 'active' && Date.parse(validExpiry) <= Date.now() ? 'expired' : status,
      expiresAt: validExpiry
    };
    if (!this.save()) {
      this.data.entitlements.membership.development = previousMembership;
      return {
        status: previousMembership.status,
        expiresAt: previousMembership.expiresAt,
        source: 'development',
        saveFailed: true
      };
    }
    const membershipStatus = this.getMembershipStatus();
    this.emit('membership:updated', membershipStatus);
    return membershipStatus;
  }

  isLanguageAccessible(languageId, now = Date.now()) {
    if (FREE_LANGUAGE_IDS.includes(languageId)) return true;
    if (!PREMIUM_LANGUAGE_IDS.includes(languageId)) return false;
    return this.data.entitlements.permanentLanguageUnlocks[languageId] === true ||
      this.isMembershipActive(now);
  }

  unlockPremiumLanguage(languageId) {
    if (!PREMIUM_LANGUAGE_IDS.includes(languageId)) {
      return { success: false, reason: 'not-premium' };
    }
    if (this.data.entitlements.permanentLanguageUnlocks[languageId] === true) {
      return { success: true, alreadyUnlocked: true };
    }
    const world = this.data.worlds[languageId];
    const price = PREMIUM_LANGUAGE_PRICES[languageId];
    if (!world || price <= 0) return { success: false, reason: 'invalid-price' };
    if (!Number.isSafeInteger(this.data.player.coins) || this.data.player.coins < 0) {
      return { success: false, reason: 'invalid-balance' };
    }
    if (this.data.player.coins < price) {
      return {
        success: false,
        reason: 'insufficient-coins',
        price,
        balance: this.data.player.coins,
        shortfall: price - this.data.player.coins
      };
    }

    const previousCoins = this.data.player.coins;
    const previousUnlocked = world.unlocked;
    this.data.player.coins -= price;
    this.data.entitlements.permanentLanguageUnlocks[languageId] = true;
    world.unlocked = true;
    if (!this.save()) {
      this.data.player.coins = previousCoins;
      this.data.entitlements.permanentLanguageUnlocks[languageId] = false;
      world.unlocked = previousUnlocked;
      return { success: false, reason: 'save-failed' };
    }
    this.emit('coins:updated', { coins: this.data.player.coins, spent: price });
    return { success: true, price };
  }

  awardFirstCompletionRewards(completion, xp, coins) {
    if (!completion || completion.isFirstCompletion !== true) {
      return { xp: 0, coins: 0 };
    }
    if (!this.addCoins(coins)) return { xp: 0, coins: 0 };
    this.addXp(xp);
    return { xp, coins };
  }

  recordLearningMissionResult(challenge, passed, score = 0) {
    if (!challenge || typeof challenge.challengeId !== 'string' ||
        typeof challenge.language !== 'string' || typeof challenge.topicId !== 'string' ||
        typeof passed !== 'boolean' || !Number.isSafeInteger(score) || score < 0 ||
        !challenge.rewards || !Number.isSafeInteger(challenge.rewards.coins) ||
        challenge.rewards.coins < 0 || !Number.isSafeInteger(challenge.rewards.xp) ||
        challenge.rewards.xp < 0 || !Number.isSafeInteger(challenge.topicMissionCount) ||
        challenge.topicMissionCount < 1) {
      return { success: false, reason: 'invalid-result' };
    }

    const missionId = challenge.challengeId;
    const topicKey = `${challenge.language}:${challenge.topicId}`;
    const previousLearningProgress = this.data.learningProgress;
    const previousPlayer = { ...this.data.player };
    const missions = { ...previousLearningProgress.missions };
    const topics = { ...previousLearningProgress.topics };
    const previousMission = missions[missionId] || {
      attempts: 0,
      successfulAttempts: 0,
      completed: false,
      mastered: false,
      bestScore: 0,
      status: 'pending',
      completedAt: null,
      lastAttemptAt: null
    };
    const mission = { ...previousMission };
    const previousTopic = topics[topicKey] || {
      attempts: 0,
      completedCount: 0,
      masteredCount: 0,
      totalMissions: 0,
      status: 'pending'
    };
    const topic = { ...previousTopic };
    const isFirstCompletion = passed && !mission.completed;
    const previousBestScore = mission.bestScore;

    if (!Number.isSafeInteger(mission.attempts + 1) ||
        !Number.isSafeInteger(topic.attempts + 1)) {
      return { success: false, reason: 'invalid-result' };
    }
    mission.attempts++;
    mission.lastAttemptAt = new Date().toISOString();
    if (passed) {
      if (!Number.isSafeInteger(mission.successfulAttempts + 1)) {
        return { success: false, reason: 'invalid-result' };
      }
      mission.successfulAttempts++;
      mission.completed = true;
      mission.completedAt = mission.completedAt || mission.lastAttemptAt;
      mission.bestScore = Math.max(mission.bestScore, score);
      const masteryThreshold = Number.isSafeInteger(challenge.masterySuccessesRequired) &&
        challenge.masterySuccessesRequired > 0
        ? challenge.masterySuccessesRequired : 2;
      mission.mastered = mission.successfulAttempts >= masteryThreshold;
    }
    mission.status = mission.mastered ? 'mastered' : (mission.completed ? 'completed' : 'attempted');
    missions[missionId] = mission;

    topic.attempts++;
    topic.totalMissions = Number.isSafeInteger(challenge.topicMissionCount) &&
      challenge.topicMissionCount > 0
      ? challenge.topicMissionCount : topic.totalMissions;
    if (isFirstCompletion) topic.completedCount++;
    if (!previousMission.mastered && mission.mastered) topic.masteredCount++;
    topic.status = topic.totalMissions > 0 && topic.masteredCount >= topic.totalMissions
      ? 'mastered'
      : (topic.totalMissions > 0 && topic.completedCount >= topic.totalMissions
        ? 'completed' : (topic.attempts > 0 ? 'attempted' : 'pending'));
    topics[topicKey] = topic;

    const scoreIncrease = Math.max(0, mission.bestScore - previousBestScore);
    const nextPlayer = { ...previousPlayer };
    if (!Number.isSafeInteger(nextPlayer.totalScore + scoreIncrease)) {
      return { success: false, reason: 'invalid-result' };
    }
    nextPlayer.totalScore += scoreIncrease;

    let rewardCoins = isFirstCompletion ? challenge.rewards.coins : 0;
    const rewardXp = isFirstCompletion ? challenge.rewards.xp : 0;
    let levelUpCount = 0;
    if (isFirstCompletion) {
      nextPlayer.xp += rewardXp;
      while (nextPlayer.xp >= this.getXpForLevel(nextPlayer.level)) {
        nextPlayer.xp -= this.getXpForLevel(nextPlayer.level);
        nextPlayer.level++;
        levelUpCount++;
      }
      nextPlayer.rank = this.getRankTitle(nextPlayer.level);
      rewardCoins += levelUpCount * 50;
    }
    if (!Number.isSafeInteger(nextPlayer.coins + rewardCoins)) {
      return { success: false, reason: 'invalid-result' };
    }
    nextPlayer.coins += rewardCoins;

    this.data.learningProgress = { missions, topics };
    Object.assign(this.data.player, nextPlayer);
    if (!this.save()) {
      this.data.learningProgress = previousLearningProgress;
      Object.assign(this.data.player, previousPlayer);
      return { success: false, reason: 'save-failed' };
    }

    if (rewardCoins > 0) {
      this.emit('coins:updated', { coins: this.data.player.coins, gained: rewardCoins });
    }
    if (rewardXp > 0 || levelUpCount > 0) {
      this.emit('stats:updated', this.data.player);
      for (let count = 0; count < levelUpCount; count++) {
        this.emit('player:levelup', { level: this.data.player.level - levelUpCount + count + 1 });
      }
    }
    this.emit('learning:updated', { missionId, topicId: topicKey, mission, topic });
    return {
      success: true,
      isFirstCompletion,
      mission,
      topic,
      scoreAdded: scoreIncrease,
      rewards: isFirstCompletion ? { xp: rewardXp, coins: rewardCoins } : { xp: 0, coins: 0 }
    };
  }

  recordPracticeAnswer(questionId, isCorrect) {
    if (typeof questionId !== 'string' || !questionId || typeof isCorrect !== 'boolean') {
      return { success: false, reason: 'invalid-answer' };
    }
    const previousProgress = this.data.practiceProgress;
    const questions = { ...previousProgress.questions };
    const previousQuestion = questions[questionId] || {
      attempts: 0,
      correctAttempts: 0,
      lastCorrect: null,
      lastAnsweredAt: null
    };
    questions[questionId] = {
      attempts: previousQuestion.attempts + 1,
      correctAttempts: previousQuestion.correctAttempts + (isCorrect ? 1 : 0),
      lastCorrect: isCorrect,
      lastAnsweredAt: new Date().toISOString()
    };
    this.data.practiceProgress = { questions };
    if (!this.save()) {
      this.data.practiceProgress = previousProgress;
      return { success: false, reason: 'save-failed' };
    }
    this.emit('practice:answered', { questionId, isCorrect, progress: questions[questionId] });
    return { success: true, progress: questions[questionId] };
  }

  recordCodingPracticeAttempt(questionId, language, passed, verdict = null) {
    if (typeof questionId !== 'string' || !questionId ||
      typeof language !== 'string' || !Object.prototype.hasOwnProperty.call(this.data.worlds, language) ||
      typeof passed !== 'boolean') {
      return { success: false, reason: 'invalid-coding-attempt' };
    }
    const questionKey = `${language}:${questionId}`;
    const previousProgress = this.data.codingPracticeProgress;
    const questions = { ...previousProgress.questions };
    const previousQuestion = questions[questionKey] || {
      language,
      questionId,
      attempts: 0,
      correctAttempts: 0,
      solved: false,
      solvedAt: null,
      lastAttemptAt: null,
      lastVerdict: 'unknown'
    };
    const attemptedAt = new Date().toISOString();
    const normalizedVerdict = passed ? 'accepted' :
      (['wrong-answer', 'compilation-error', 'runtime-error', 'time-limit', 'provider-error'].includes(verdict)
        ? verdict : 'wrong-answer');
    const progress = {
      ...previousQuestion,
      attempts: previousQuestion.attempts + 1,
      correctAttempts: previousQuestion.correctAttempts + (passed ? 1 : 0),
      solved: previousQuestion.solved || passed,
      solvedAt: previousQuestion.solvedAt || (passed ? attemptedAt : null),
      lastAttemptAt: attemptedAt,
      lastVerdict: normalizedVerdict
    };
    questions[questionKey] = progress;
    this.data.codingPracticeProgress = { questions };
    if (!this.save()) {
      this.data.codingPracticeProgress = previousProgress;
      return { success: false, reason: 'save-failed' };
    }
    this.emit('coding-practice:attempted', {
      language,
      questionId,
      passed,
      firstSolve: passed && !previousQuestion.solved,
      progress
    });
    return {
      success: true,
      firstSolve: passed && !previousQuestion.solved,
      progress
    };
  }

  getCodingPracticeStats(language = null) {
    const questions = Object.values(this.data.codingPracticeProgress.questions)
      .filter(progress => !language || progress.language === language);
    const attempted = questions.reduce((total, progress) => total + progress.attempts, 0);
    const solved = questions.filter(progress => progress.solved).length;
    const acceptedAttempts = questions.reduce((total, progress) => total + progress.correctAttempts, 0);
    return {
      attempted,
      solved,
      accuracy: attempted ? Math.round((acceptedAttempts / attempted) * 100) : 0
    };
  }

  // XP & Level Progression Algorithm
  getXpForLevel(level) {
    // Progressive XP curve: Level 1 = 100, Level 2 = 250, etc.
    return Math.floor(100 * Math.pow(level, 1.4));
  }

  getRankTitle(level) {
    if (level >= 36) return 'GLITCH LEGEND';
    if (level >= 26) return 'GLITCH HUNTER';
    if (level >= 19) return 'CODE MASTER';
    if (level >= 13) return 'CODE HUNTER';
    if (level >= 8)  return 'DEBUGGER';
    if (level >= 4)  return 'CODER';
    return 'BEGINNER';
  }

  addXp(amount) {
    this.data.player.xp += amount;
    let leveledUp = false;

    while (this.data.player.xp >= this.getXpForLevel(this.data.player.level)) {
      this.data.player.xp -= this.getXpForLevel(this.data.player.level);
      this.data.player.level++;
      leveledUp = true;
      // Level-up rewards
      this.addCoins(50);
      this.emit('player:levelup', { level: this.data.player.level });
    }

    this.data.player.rank = this.getRankTitle(this.data.player.level);
    this.save();
    this.emit('stats:updated', this.data.player);
    return leveledUp;
  }

  addCoins(amount) {
    if (!Number.isSafeInteger(amount) || amount < 0 ||
        !Number.isSafeInteger(this.data.player.coins) ||
        !Number.isSafeInteger(this.data.player.coins + amount)) {
      console.error('Rejected invalid coin reward.', amount);
      return false;
    }
    const previousCoins = this.data.player.coins;
    this.data.player.coins += amount;
    if (!this.save()) {
      this.data.player.coins = previousCoins;
      return false;
    }
    this.emit('coins:updated', { coins: this.data.player.coins, gained: amount });
    return true;
  }

  spendCoins(amount) {
    if (!Number.isSafeInteger(amount) || amount < 0 ||
        !Number.isSafeInteger(this.data.player.coins) || this.data.player.coins < 0) {
      console.error('Rejected invalid coin transaction.', amount);
      return false;
    }
    if (this.data.player.coins < amount) return false;

    const previousCoins = this.data.player.coins;
    this.data.player.coins -= amount;
    if (!this.save()) {
      this.data.player.coins = previousCoins;
      return false;
    }
    this.emit('coins:updated', { coins: this.data.player.coins, spent: amount });
    return true;
  }

  addStars(amount) {
    this.data.player.stars += amount;
    this.save();
    this.emit('stars:updated', { stars: this.data.player.stars, gained: amount });
  }

  recordLevelCompletion(worldId, levelId, starsEarned, score) {
    const world = this.data.worlds[worldId];
    if (!world || typeof levelId !== 'string' || levelId.length === 0) {
      return { isFirstCompletion: false, starsAdded: 0 };
    }

    // Track language played for achievement
    this.data.achievements.progress.languagesPlayed.add(worldId);

    const previouslyCompleted = Object.prototype.hasOwnProperty.call(world.completedLevels, levelId) &&
      Number(world.completedLevels[levelId]) > 0;
    const prevStars = Number(world.completedLevels[levelId]) || 0;
    let starsAdded = 0;
    if (starsEarned > prevStars) {
      starsAdded = starsEarned - prevStars;
      world.completedLevels[levelId] = starsEarned;
      world.starsEarned += starsAdded;
      this.addStars(starsAdded);
    }

    const isFirstCompletion = !previouslyCompleted;
    if (isFirstCompletion) this.data.player.levelsCompleted++;
    this.data.player.totalScore += score;
    this.save();
    this.emit('level:completed', { worldId, levelId, starsEarned, score });
    return { isFirstCompletion, starsAdded };
  }

  // Daily Streak Verification
  checkDailyStreak() {
    const today = new Date().toISOString().split('T')[0];
    const lastActive = this.data.player.lastActiveDate;

    if (!lastActive) {
      this.data.player.lastActiveDate = today;
      this.data.player.currentStreak = 1;
      this.save();
      return;
    }

    const diffDays = Math.floor((new Date(today) - new Date(lastActive)) / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      // Consecutive day login!
      this.data.player.lastActiveDate = today;
      this.data.player.currentStreak += 1;
    } else if (diffDays > 1) {
      // Streak broken
      this.data.player.lastActiveDate = today;
      this.data.player.currentStreak = 1;
    }
    this.save();
  }

  claimStreakReward(day) {
    const today = new Date().toISOString().split('T')[0];
    if (this.data.player.streakClaimedDate === today) {
      return { success: false, reason: 'Already claimed today!' };
    }

    const rewards = [20, 30, 50, 70, 100, 150, 250];
    const expectedDay = ((this.data.player.currentStreak - 1) % 7) + 1;
    if (!Number.isInteger(day) || day !== expectedDay) {
      return { success: false, reason: 'Invalid streak reward day.' };
    }
    const rewardCoins = rewards[day - 1];
    const previousCoins = this.data.player.coins;
    const previousClaimedDate = this.data.player.streakClaimedDate;
    if (!Number.isSafeInteger(previousCoins + rewardCoins)) {
      return { success: false, reason: 'Invalid coin balance.' };
    }
    this.data.player.coins += rewardCoins;
    this.data.player.streakClaimedDate = today;
    if (!this.save()) {
      this.data.player.coins = previousCoins;
      this.data.player.streakClaimedDate = previousClaimedDate;
      return { success: false, reason: 'Could not save daily reward.' };
    }
    this.emit('coins:updated', { coins: this.data.player.coins, gained: rewardCoins });
    return { success: true, coins: rewardCoins };
  }

  // Reset progress (for testing or user settings)
  resetAllProgress() {
    localStorage.removeItem(STORAGE_KEY);
    this.data = createDefaultState();
    this.save();
    window.location.reload();
  }
}

// Global singleton instance
window.GameState = new StateManager();

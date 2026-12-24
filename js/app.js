/**
 * GLITCH RUNNER - MAIN APPLICATION ORCHESTRATOR
 * Connects HUD, navigation router, modal handlers, profile management, and global key bindings.
 */

class AppController {
  constructor() {
    this.currentView = 'home';
    this.init();
  }

  init() {
    // Apply saved theme
    const activeTheme = window.GameState.data.customization.activeTheme || 'cyber-hacker';
    document.documentElement.setAttribute('data-theme', activeTheme);

    if (!window.CodingArena) window.CodingArena = new CodingArena();
    this.bindDOMEvents();
    window.GameState.on('coins:updated', () => {
      this.updateAllHUD();
      const storeModal = document.getElementById('modal-store');
      if (window.Store && storeModal && storeModal.classList.contains('active')) {
        window.Store.renderStore();
      }
      if (window.WorldMap && window.WorldMap.pendingUnlock) {
        window.WorldMap.renderUnlockDialog();
      }
      const profileModal = document.getElementById('modal-profile');
      if (profileModal && profileModal.classList.contains('active')) this.renderProfile();
    });
    window.GameState.on('profile:updated', () => {
      this.updateAllHUD();
      const profileModal = document.getElementById('modal-profile');
      if (profileModal && profileModal.classList.contains('active')) this.renderProfile();
    });
    window.GameState.on('membership:updated', () => {
      this.renderWorldsGrid();
      if (window.WorldMap && window.WorldMap.pendingUnlock) window.WorldMap.renderUnlockDialog();
      const profileModal = document.getElementById('modal-profile');
      if (profileModal && profileModal.classList.contains('active')) this.renderProfile();
    });
    this.updateAllHUD();
    this.renderWorldsGrid();
    this.showView('home');

  }

  // View Router (home, worlds, world-map, arena)
  showView(viewId) {
    const previousView = this.currentView;
    if (previousView === 'battle-zone' && viewId !== 'battle-zone' && window.BattleZone) {
      window.BattleZone.onViewHidden();
    }
    if (previousView === 'arena' && viewId !== 'arena' && window.BattleZone?.worldEntry) {
      window.BattleZone.onViewHidden();
    }
    this.updateAllHUD();
    this.currentView = viewId;
    document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));

    const target = document.getElementById(`view-${viewId}`);
    if (target) {
      target.classList.add('active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Update active nav tab
    document.querySelectorAll('.nav-tab').forEach(tab => {
      if (tab.getAttribute('data-view') === viewId) tab.classList.add('active');
      else tab.classList.remove('active');
    });

    if (viewId === 'worlds') {
      this.renderWorldsGrid();
    }
    if (viewId === 'learning') {
      this.renderLearningDashboard();
    }
    if (viewId === 'practice') {
      if (window.Practice) window.Practice.openLanding();
      else if (window.PracticeLanding) window.PracticeLanding.open();
    }
    if (viewId === 'coding-arena' && window.CodingArena) {
      window.CodingArena.renderDashboard();
      window.CodingArena.renderQuestionList();
    }
    if (viewId === 'battle-zone' && window.BattleZone) {
      window.BattleZone.onViewActivated();
    }
    if (viewId === 'arena' && window.BattleZone?.worldEntry) {
      window.BattleZone.onViewActivated();
    }
  }

  // Update HUD elements across the app
  updateAllHUD() {
    const player = window.GameState.data.player;
    const inv = window.GameState.data.inventory;

    // HUD Header stats
    const avatarEls = document.querySelectorAll('.hud-avatar-icon');
    avatarEls.forEach(el => el.textContent = player.avatar || '⚡');

    const nameEls = document.querySelectorAll('.hud-player-name-val');
    nameEls.forEach(el => el.textContent = player.username || 'CodeHunter');

    const levelEls = document.querySelectorAll('.hud-level-val');
    levelEls.forEach(el => el.textContent = player.level);

    const coinsEls = document.querySelectorAll('.hud-coins-val');
    const formattedCoins = player.coins.toLocaleString();
    coinsEls.forEach(el => el.textContent = formattedCoins);

    const starsEls = document.querySelectorAll('.hud-stars-val');
    starsEls.forEach(el => el.textContent = player.stars);

    const streakEls = document.querySelectorAll('.hud-streak-val');
    streakEls.forEach(el => el.textContent = `${player.currentStreak}d`);

    // XP Progress Bar
    const xpNeeded = window.GameState.getXpForLevel(player.level);
    const xpPct = Math.min(100, Math.round((player.xp / xpNeeded) * 100));
    const xpFill = document.getElementById('hud-xp-fill');
    if (xpFill) xpFill.style.width = `${xpPct}%`;

    // Home Hub Quick Stats
    const homeLevels = document.getElementById('home-stat-levels');
    const homeScore = document.getElementById('home-stat-score');
    const homeRank = document.getElementById('home-stat-rank');
    const homeCoins = document.getElementById('home-stat-coins');
    if (homeLevels) homeLevels.textContent = player.levelsCompleted;
    if (homeScore) homeScore.textContent = player.totalScore.toLocaleString();
    if (homeRank) homeRank.textContent = player.rank;
    if (homeCoins) homeCoins.textContent = formattedCoins;
    const profileCoins = document.getElementById('profile-coins-val');
    if (profileCoins) profileCoins.textContent = formattedCoins;
  }

  // Render 10 Programming Worlds Grid on Home & Worlds view
  renderWorldsGrid(filter = 'all') {
    const containers = [
      document.getElementById('home-worlds-grid'),
      document.getElementById('all-worlds-grid')
    ];

    containers.forEach(grid => {
      if (!grid) return;

      const worlds = window.WORLDS_CONFIG.filter(w => {
        if (filter === 'free') return w.tier === 'free';
        if (filter === 'premium') return w.tier === 'premium';
        return true;
      });

      grid.innerHTML = worlds.map(w => {
        const state = window.GameState.data.worlds[w.id] || { completedLevels: {}, starsEarned: 0, unlocked: w.tier === 'free' };
        const isAccessible = window.GameState.isLanguageAccessible(w.id);
        const permanentlyUnlocked = window.GameState.data.entitlements.permanentLanguageUnlocks[w.id] === true;
        const membershipAccess = w.tier === 'premium' && !permanentlyUnlocked &&
          window.GameState.isMembershipActive();
        const accessStatus = w.tier === 'free'
          ? 'FREE ACCESS'
          : (permanentlyUnlocked ? 'PERMANENTLY UNLOCKED' : (membershipAccess ? 'MEMBERSHIP ACCESS' : 'LOCKED'));
        const completedLevelsCount = Object.keys(state.completedLevels || {}).length;
        const totalWorldLevels = 51;
        const progressPct = Math.min(100, Math.round((completedLevelsCount / totalWorldLevels) * 100));

        return `
          <div class="world-card ${!isAccessible ? 'locked' : ''}" data-world-id="${w.id}">
            <div class="world-card-top">
              <div class="world-icon-wrapper">${w.icon}</div>
              <span class="world-badge-tier ${w.tier}">${w.tier.toUpperCase()} ${!isAccessible ? '🔒' : ''}</span>
            </div>
            <div class="world-name">${w.name}</div>
            <div class="world-access-status ${isAccessible ? 'accessible' : 'locked'}">${accessStatus}</div>
            ${w.tier === 'premium' ? `<div class="world-unlock-price">Permanent unlock: ${window.PREMIUM_LANGUAGE_PRICES[w.id].toLocaleString()} 🪙</div>` : ''}
            ${membershipAccess ? `<button class="btn-cyber-secondary world-permanent-unlock" data-world-id="${w.id}" type="button">BUY PERMANENT UNLOCK</button>` : ''}
            <div class="world-desc">${w.description}</div>
            
            <div class="world-progress-bar">
              <div class="world-progress-fill" style="width: ${progressPct}%;"></div>
            </div>

            <div class="world-meta-row">
              <span>${completedLevelsCount}/${totalWorldLevels} Levels</span>
              <span class="world-meta-stars">⭐ ${state.starsEarned || 0}</span>
            </div>
          </div>
        `;
      }).join('');

      // Attach click to open world map
      grid.querySelectorAll('.world-card').forEach(card => {
        card.addEventListener('click', () => {
          const worldId = card.getAttribute('data-world-id');
          if (window.WorldMap) window.WorldMap.openWorld(worldId);
        });
      });
      grid.querySelectorAll('.world-permanent-unlock').forEach(button => {
        button.addEventListener('click', event => {
          event.stopPropagation();
          if (window.WorldMap) window.WorldMap.openUnlockDialog(button.getAttribute('data-world-id'));
        });
      });
    });
  }

  renderProfile() {
    const p = window.GameState.data.player;
    const stats = window.GameState.getPlayerProfileStats();
    const avatar = document.getElementById('profile-avatar-display');
    const nameInput = document.getElementById('profile-username-input');
    const avatarSelect = document.getElementById('profile-avatar-select');
    if (avatar) avatar.textContent = p.avatar || '⚡';
    if (nameInput && document.activeElement !== nameInput) nameInput.value = p.username;

    if (avatarSelect && document.activeElement !== avatarSelect) {
      const catalog = window.STORE_CATALOG?.avatars || [];
      const unlockedAvatars = window.GameState.data.customization.unlockedAvatars || [];
      const availableAvatars = catalog.filter(item =>
        unlockedAvatars.includes(item.id)
      );
      if (!availableAvatars.some(item => item.id === p.avatar)) {
        availableAvatars.unshift({ id: p.avatar, name: 'Current avatar', icon: p.avatar, unavailable: true });
      }
      avatarSelect.innerHTML = availableAvatars.map(item =>
        `<option value="${this.escapeHtml(item.id)}" ${item.id === p.avatar ? 'selected' : ''} ${item.unavailable ? 'disabled' : ''}>${this.escapeHtml(item.icon)} ${this.escapeHtml(item.name)}</option>`
      ).join('');
    }

    const textValues = {
      'profile-level-badge': `LEVEL ${stats.level}`,
      'profile-rank-title': p.rank,
      'profile-xp-value': `${stats.xp.toLocaleString()} / ${stats.xpForNextLevel.toLocaleString()} XP`,
      'profile-coins-val': stats.coins.toLocaleString(),
      'profile-levels-val': stats.completedLevels.toLocaleString(),
      'profile-score-val': stats.totalScore.toLocaleString(),
      'profile-stars-val': stats.stars.toLocaleString(),
      'profile-languages-played': stats.languagesPlayed.toLocaleString(),
      'profile-permanent-unlocks': stats.permanentLanguagesUnlocked.toLocaleString(),
      'profile-achievements-count': stats.achievementsUnlocked.toLocaleString(),
      'profile-streak-val': `${p.currentStreak} ${p.currentStreak === 1 ? 'Day' : 'Days'}`,
      'profile-coding-solved': String(new Set(window.CodingArena?.progress?.solved || []).size)
    };
    Object.keys(textValues).forEach(id => {
      const element = document.getElementById(id);
      if (element) element.textContent = textValues[id];
    });
    const xpFill = document.getElementById('profile-xp-fill');
    if (xpFill) xpFill.style.width = `${stats.xpProgressPercent}%`;

    const membership = window.GameState.getMembershipStatus();
    const membershipStatus = membership.status === 'cancelled' ? 'inactive' : membership.status;
    const membershipBadge = document.getElementById('profile-membership-status');
    const membershipExpiry = document.getElementById('profile-membership-expiry');
    const membershipSource = document.getElementById('profile-membership-source');
    if (membershipBadge) {
      membershipBadge.textContent = membershipStatus.toUpperCase();
      membershipBadge.className = `membership-status-badge ${membershipStatus}`;
    }
    if (membershipExpiry) {
      membershipExpiry.textContent = membership.expiresAt
        ? `Expires: ${new Date(membership.expiresAt).toLocaleString()}`
        : (membershipStatus === 'active' ? 'Active membership; expiry unavailable.' : 'No active membership.');
    }
    if (membershipSource) {
      if (membership.source === 'development') {
        membershipSource.textContent = 'LOCAL DEVELOPMENT / TESTING ONLY — not payment verification.';
      } else if (membership.source === 'server-verified') {
        membershipSource.textContent = 'Server entitlement snapshot; this client display does not process payments.';
      } else {
        membershipSource.textContent = 'Membership plans and payment processing are not configured.';
      }
    }
    const premiumLanguages = window.WORLDS_CONFIG.filter(world => world.tier === 'premium');
    const premiumList = document.getElementById('profile-premium-languages');
    if (premiumList) {
      premiumList.innerHTML = premiumLanguages.map(world =>
        `<span class="membership-language-chip">${this.escapeHtml(world.icon)} ${this.escapeHtml(world.name)}</span>`
      ).join('');
    }

    const listContainer = document.getElementById('profile-languages-list');
    if (listContainer) {
      listContainer.innerHTML = window.WORLDS_CONFIG.map(w => {
        const state = window.GameState.data.worlds[w.id] || { completedLevels: {}, starsEarned: 0 };
        const completedCount = Object.keys(state.completedLevels || {}).filter(
          levelId => Number(state.completedLevels[levelId]) > 0
        ).length;
        const total = 51;
        const pct = Math.min(100, Math.round((completedCount / total) * 100));
        const permanentlyUnlocked = window.GameState.data.entitlements.permanentLanguageUnlocks[w.id] === true;
        const membershipAccess = w.tier === 'premium' && !permanentlyUnlocked &&
          window.GameState.isMembershipActive();
        const accessStatus = w.tier === 'free'
          ? 'FREE ACCESS'
          : (permanentlyUnlocked ? 'PERMANENTLY UNLOCKED' : (membershipAccess ? 'MEMBERSHIP ACCESS' : 'LOCKED'));
        const statusClass = w.tier === 'free' || permanentlyUnlocked
          ? 'unlocked'
          : (membershipAccess ? 'membership' : 'locked');

        return `
          <div class="profile-lang-item">
            <div class="profile-lang-header">
              <span>${this.escapeHtml(w.icon)} ${this.escapeHtml(w.name)} <small>${w.tier.toUpperCase()}</small></span>
              <span>Level ${completedCount}/${total} (${pct}%) &bull; ⭐ ${Number(state.starsEarned) || 0}</span>
            </div>
            <span class="profile-lang-status ${statusClass}">${accessStatus}</span>
            <div class="world-progress-bar" style="margin-bottom: 0;">
              <div class="world-progress-fill" style="width: ${pct}%;"></div>
            </div>
          </div>
        `;
      }).join('');
    }

    if (window.Achievements) window.Achievements.renderCollection('profile-achievements-list');
  }

  // Open the existing player profile modal.
  openProfileModal() {
    this.renderProfile();
    const modal = document.getElementById('modal-profile');
    if (modal) modal.classList.add('active');
  }

  // Open Settings Modal
  openSettingsModal() {
    const state = window.GameState.data;
    const soundCheck = document.getElementById('setting-sound-toggle');
    if (soundCheck) soundCheck.checked = state.settings.soundEnabled;

    const themeSelect = document.getElementById('setting-theme-select');
    if (themeSelect) themeSelect.value = state.customization.activeTheme;

    const modal = document.getElementById('modal-settings');
    if (modal) modal.classList.add('active');
  }

  bindDOMEvents() {
    // Brand click -> return to home hub
    document.querySelector('.brand-section')?.addEventListener('click', () => {
      this.showView('home');
      if (window.Sound) window.Sound.playClick();
    });

    // Nav Tabs clicks
    document.querySelectorAll('.nav-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const view = tab.getAttribute('data-view');
        if (view) {
          this.showView(view);
          if (window.Sound) window.Sound.playClick();
        }
      });
    });

    document.getElementById('learning-back-categories')?.addEventListener('click', () => {
      document.getElementById('learning-topic-panel').classList.add('dsa-hidden');
      document.getElementById('learning-category-grid').classList.remove('dsa-hidden');
    });
    document.getElementById('learning-back-topics')?.addEventListener('click', () => {
      document.getElementById('learning-workspace').classList.add('dsa-hidden');
      document.getElementById('learning-dashboard').classList.remove('dsa-hidden');
      if (this.activeLearningCategory) {
        this.openLearningCategory(this.activeLearningCategory);
      } else {
        this.renderLearningDashboard();
      }
    });
    document.getElementById('dsa-language')?.addEventListener('change', event => {
      if (window.DSAControllerInstance) {
        window.DSAControllerInstance.changeLanguage(event.target.value);
      }
    });
    document.querySelector('[data-dsa-control="speed"]')?.addEventListener('input', event => {
      const label = document.getElementById('dsa-speed-value');
      if (label) label.textContent = `${event.target.value}×`;
    });

    // HUD Action buttons
    document.getElementById('btn-hud-sound')?.addEventListener('click', () => {
      const enabled = window.Sound.toggleSound();
      const btn = document.getElementById('btn-hud-sound');
      if (btn) btn.textContent = enabled ? '🔊' : '🔇';
      if (window.VisualFx) window.VisualFx.toast(enabled ? 'Sound Enabled' : 'Sound Muted', '🔊', 'info');
    });

    document.getElementById('btn-hud-profile')?.addEventListener('click', () => {
      this.openProfileModal();
      if (window.Sound) window.Sound.playClick();
    });

    document.getElementById('btn-hud-settings')?.addEventListener('click', () => {
      this.openSettingsModal();
      if (window.Sound) window.Sound.playClick();
    });

    // Hero buttons
    document.getElementById('btn-continue-journey')?.addEventListener('click', () => {
      // Find first incomplete free world or open javascript
      window.WorldMap.openWorld('javascript');
    });

    document.getElementById('btn-explore-worlds')?.addEventListener('click', () => {
      this.showView('worlds');
    });

    document.getElementById('btn-home-daily')?.addEventListener('click', () => {
      if (window.Daily) window.Daily.openDailyModal();
    });

    // World Filter buttons
    document.querySelectorAll('.worlds-filter-tabs .filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.worlds-filter-tabs .filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.getAttribute('data-filter');
        this.renderWorldsGrid(filter);
      });
    });

    // World Map header back button
    document.getElementById('btn-map-back')?.addEventListener('click', () => {
      this.showView('worlds');
      if (window.Sound) window.Sound.playClick();
    });

    // Powerup Tray buttons in Game Arena
    document.getElementById('btn-use-hint')?.addEventListener('click', () => window.Game.useHint());
    document.getElementById('btn-use-time')?.addEventListener('click', () => window.Game.useTimeBoost());
    document.getElementById('btn-use-life')?.addEventListener('click', () => window.Game.useExtraLife());
    document.getElementById('btn-use-shield')?.addEventListener('click', () => window.Game.useShield());

    // Result Overlay buttons
    document.getElementById('btn-result-next')?.addEventListener('click', () => {
      document.getElementById('modal-result').classList.remove('active');
      // Advance to world map to select next node
      window.WorldMap.openWorld(window.Game.currentLevel.worldId);
    });

    document.getElementById('btn-result-retry')?.addEventListener('click', () => {
      document.getElementById('modal-result').classList.remove('active');
      window.Game.startLevel(window.Game.currentLevel.id);
    });

    document.getElementById('btn-result-map')?.addEventListener('click', () => {
      document.getElementById('modal-result').classList.remove('active');
      window.WorldMap.openWorld(window.Game.currentLevel.worldId);
    });

    // Game Over Overlay buttons
    document.getElementById('btn-gameover-revive')?.addEventListener('click', () => {
      window.Game.reviveWithCoins();
    });

    document.getElementById('btn-gameover-retry')?.addEventListener('click', () => {
      document.getElementById('modal-gameover').classList.remove('active');
      window.Game.startLevel(window.Game.currentLevel.id);
    });

    document.getElementById('btn-gameover-home')?.addEventListener('click', () => {
      document.getElementById('modal-gameover').classList.remove('active');
      this.showView('home');
    });

    // Close Modal buttons (all modals)
    document.querySelectorAll('.btn-close-modal, .modal-backdrop').forEach(el => {
      el.addEventListener('click', (e) => {
        if (e.target === el || el.classList.contains('btn-close-modal')) {
          document.querySelectorAll('.modal-backdrop').forEach(m => m.classList.remove('active'));
        }
      });
    });

    // Prevent backdrop click when clicking modal content
    document.querySelectorAll('.modal-content').forEach(c => {
      c.addEventListener('click', (e) => e.stopPropagation());
    });

    // Profile identity controls
    document.getElementById('btn-save-username')?.addEventListener('click', () => {
      const newName = document.getElementById('profile-username-input').value;
      const result = window.GameState.setPlayerName(newName);
      this.showProfileFeedback(
        result.success ? 'Display name saved.' :
          (result.reason === 'invalid-name' ? 'Enter a name of 1–24 characters.' : 'Could not save your display name.'),
        result.success
      );
    });
    document.getElementById('profile-username-input')?.addEventListener('keydown', event => {
      if (event.key === 'Enter') document.getElementById('btn-save-username').click();
    });
    document.getElementById('btn-save-avatar')?.addEventListener('click', () => {
      const avatar = document.getElementById('profile-avatar-select').value;
      const result = window.GameState.setPlayerAvatar(avatar);
      this.showProfileFeedback(
        result.success ? 'Avatar saved.' :
          (result.reason === 'avatar-not-unlocked' ? 'Select an avatar already in your collection.' : 'Could not save your avatar.'),
        result.success
      );
    });

    // Store Tab Category Switchers
    document.querySelectorAll('.store-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.store-tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const cat = btn.getAttribute('data-cat');
        window.Store.openStore(cat);
      });
    });

    // Daily Mission Start Button in Modal
    document.getElementById('btn-start-daily-mission')?.addEventListener('click', () => {
      window.Daily.startDailyMission();
    });

    // Settings Sound Toggle
    document.getElementById('setting-sound-toggle')?.addEventListener('change', (e) => {
      window.Sound.enabled = e.target.checked;
      window.GameState.data.settings.soundEnabled = e.target.checked;
      window.GameState.save();
      const btn = document.getElementById('btn-hud-sound');
      if (btn) btn.textContent = e.target.checked ? '🔊' : '🔇';
    });

    // Settings Theme Dropdown
    document.getElementById('setting-theme-select')?.addEventListener('change', (e) => {
      const selected = e.target.value;
      window.GameState.data.customization.activeTheme = selected;
      window.GameState.save();
      document.documentElement.setAttribute('data-theme', selected);
      if (window.DSARendererInstance) window.DSARendererInstance.syncTheme();
      if (window.VisualFx) window.VisualFx.toast(`Theme shifted to ${selected.toUpperCase()}`, '🎨', 'info');
    });

    // Settings Reset Button
    document.getElementById('btn-reset-game')?.addEventListener('click', () => {
      if (confirm('CRITICAL WARNING: This will permanently wipe all local game progress, coins, stars, and levels! Continue?')) {
        window.GameState.resetAllProgress();
      }
    });

    // Global Keyboard Shortcuts (1, 2, 3, 4 for multi-choice answers)
    window.addEventListener('keydown', (e) => {
      if (['1', '2', '3', '4'].includes(e.key)) {
        const idx = parseInt(e.key) - 1;
        const optBtn = document.querySelectorAll('.options-grid .option-btn')[idx];
        if (optBtn) optBtn.click();
      } else if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop').forEach(m => m.classList.remove('active'));
      }
    });
  }

  renderLearningDashboard() {
    if (!window.DSAProgressInstance && window.ProgressManager) {
      window.DSAProgressInstance = new window.ProgressManager();
    }
    const categories = window.TopicRegistry?.getAllCategories() || [];
    const progress = window.DSAProgressInstance;
    const completed = progress ? progress.getCompletedTopics().length : 0;
    const total = categories.reduce((sum, category) => sum + category.topics.length, 0);
    const completedEl = document.getElementById('learning-completed-count');
    const totalEl = document.getElementById('learning-total-count');
    const fill = document.getElementById('learning-progress-fill');
    if (completedEl) completedEl.textContent = String(completed);
    if (totalEl) totalEl.textContent = String(total);
    if (fill) fill.style.width = `${total ? Math.min(100, completed / total * 100) : 0}%`;

    const grid = document.getElementById('learning-category-grid');
    if (!grid) return;
    const icons = { arrays: '▦', strings: 'Aa', sorting: '↕', recursion: '⟳', 'linked-list': '↪', 'stacks-queues': '▤', trees: '⑂', graphs: '◉' };
    grid.innerHTML = categories.map(category => {
      const categoryProgress = progress ? progress.getCategoryProgress(category.id) : 0;
      return `<button type="button" class="learning-category-card" data-learning-category="${category.id}">
        <span class="learning-category-icon">${icons[category.id] || '◇'}</span>
        <span class="learning-category-count">${category.topics.length} algorithms</span>
        <h2>${category.title}</h2><p>${category.description}</p>
        <span class="learning-category-progress">${Math.round(categoryProgress)}% complete</span>
        <span class="learning-progress-track"><span style="width:${categoryProgress}%"></span></span>
      </button>`;
    }).join('');
    grid.querySelectorAll('[data-learning-category]').forEach(card => {
      card.addEventListener('click', () => this.openLearningCategory(card.dataset.learningCategory));
    });
    document.getElementById('learning-topic-panel').classList.add('dsa-hidden');
    document.getElementById('learning-category-grid').classList.remove('dsa-hidden');
    document.getElementById('learning-workspace').classList.add('dsa-hidden');
    document.getElementById('learning-dashboard').classList.remove('dsa-hidden');
  }

  openLearningCategory(categoryId) {
    const category = window.TopicRegistry.getCategory(categoryId);
    if (!category) return;
    this.activeLearningCategory = categoryId;
    const progress = window.DSAProgressInstance;
    document.getElementById('learning-category-title').textContent = category.title;
    document.getElementById('learning-category-description').textContent = category.description;
    const grid = document.getElementById('learning-topic-grid');
    grid.innerHTML = category.topics.map(topic => {
      const percentage = progress ? progress.getTopicProgress(topic.id) : 0;
      const done = progress && progress.isTopicCompleted(topic.id);
      return `<button type="button" class="learning-topic-card" data-learning-topic="${topic.id}">
        <span class="learning-topic-meta">${topic.difficulty} · ${topic.complexity}</span>
        <h3>${topic.title}${done ? ' ✓' : ''}</h3><p>${topic.description}</p>
        <span class="learning-progress-track"><span style="width:${percentage}%"></span></span>
      </button>`;
    }).join('');
    grid.querySelectorAll('[data-learning-topic]').forEach(card => {
      card.addEventListener('click', () => this.openDSAVisualizer(card.dataset.learningTopic));
    });
    document.getElementById('learning-category-grid').classList.add('dsa-hidden');
    document.getElementById('learning-topic-panel').classList.remove('dsa-hidden');
  }

  initializeDSA() {
    if (window.DSAControllerInstance) return true;
    const modules = {
      array: new window.ArrayAlgorithms(),
      string: new window.StringAlgorithms(),
      sorting: new window.SortingAlgorithms(),
      recursion: new window.RecursionAlgorithms(),
      linkedList: new window.LinkedListAlgorithms(),
      stackQueue: new window.StackQueueAlgorithms(),
      tree: new window.TreeAlgorithms(),
      graph: new window.GraphAlgorithms()
    };
    const renderer = new window.CanvasRenderer(document.getElementById('dsa-canvas'));
    const engine = new window.StepEngine();
    const languageManager = new window.LanguageManager();
    const progressManager = window.DSAProgressInstance || new window.ProgressManager();
    const controls = new window.VisualizerControls({
      container: document.getElementById('dsa-controls'),
      engine
    });
    const controller = new window.DSAController({
      registry: window.TopicRegistry,
      engine,
      renderer,
      languageManager,
      controls,
      progressManager,
      algorithmModules: modules,
      codeElement: document.getElementById('dsa-code'),
      statusElement: document.getElementById('dsa-status'),
      topicTitleElement: document.getElementById('dsa-topic-title'),
      descriptionElement: document.getElementById('dsa-topic-description')
    });
    controller.initialize();
    window.DSAControllerInstance = controller;
    window.DSARendererInstance = renderer;
    window.DSAProgressInstance = progressManager;
    window.DSAEngineInstance = engine;
    window.DSAControlsInstance = controls;
    return true;
  }

  openDSAVisualizer(topicId) {
    document.getElementById('learning-dashboard').classList.add('dsa-hidden');
    document.getElementById('learning-workspace').classList.remove('dsa-hidden');
    requestAnimationFrame(() => {
      try {
        this.initializeDSA();
        const topic = window.DSAControllerInstance.loadTopic(topicId);
        if (!topic) throw new Error(`Could not load topic: ${topicId}`);
        const select = document.getElementById('dsa-language');
        if (select) select.value = window.DSAControllerInstance.currentLanguage;
        const sceneLabel = document.getElementById('dsa-scene-label');
        if (sceneLabel) sceneLabel.textContent = topic.visualizer || 'Canvas';
      } catch (error) {
        console.error('Unable to open DSA visualizer:', error);
        const status = document.getElementById('dsa-status');
        if (status) status.textContent = error.message;
      }
    });
  }

  showProfileFeedback(message, success) {
    const feedback = document.getElementById('profile-feedback');
    if (!feedback) return;
    feedback.textContent = message;
    feedback.className = `profile-feedback ${success ? 'success' : 'error'}`;
    if (success && window.VisualFx) window.VisualFx.toast(message, '👤', 'success');
  }

  escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}

// Boot application when DOM is ready
window.addEventListener('DOMContentLoaded', () => {
  window.App = new AppController();
});

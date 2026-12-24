/**
 * GLITCH RUNNER - 51-LEVEL EXPEDITION WORLD MAP ENGINE
 * Renders 7 distinct Areas per language world and 51 connected progression nodes.
 */

class WorldMapEngine {
  constructor() {
    this.currentWorldId = 'javascript';
    this.currentAreaIndex = 0;
    this.pendingUnlock = null;

    document.getElementById('btn-confirm-language-unlock')?.addEventListener('click', () => {
      this.confirmLanguageUnlock();
    });
    document.getElementById('btn-cancel-language-unlock')?.addEventListener('click', () => {
      this.closeUnlockDialog();
    });
    document.getElementById('btn-close-language-unlock')?.addEventListener('click', () => {
      this.closeUnlockDialog();
    });
    document.getElementById('modal-language-unlock')?.addEventListener('click', event => {
      if (event.target.id === 'modal-language-unlock') this.closeUnlockDialog();
    });
  }

  openWorld(worldId, targetAreaIdx = 0) {
    const worldConfig = window.WORLDS_CONFIG.find(w => w.id === worldId);
    if (!worldConfig) return;

    if (!window.GameState.isLanguageAccessible(worldId)) {
      if (worldConfig.tier === 'premium') {
        this.pendingUnlock = { worldId, targetAreaIdx };
        this.renderUnlockDialog();
        return;
      }
      return;
    }

    this.currentWorldId = worldId;
    this.currentAreaIndex = targetAreaIdx;
    this.renderMap(worldId);
    if (window.App) window.App.showView('world-map');
  }

  openUnlockDialog(worldId, targetAreaIdx = 0) {
    const worldConfig = window.WORLDS_CONFIG.find(world => world.id === worldId);
    if (!worldConfig || worldConfig.tier !== 'premium') return;
    if (window.GameState.data.entitlements.permanentLanguageUnlocks[worldId] === true) return;
    this.pendingUnlock = { worldId, targetAreaIdx };
    this.renderUnlockDialog();
  }

  renderUnlockDialog() {
    if (!this.pendingUnlock) return;
    const worldConfig = window.WORLDS_CONFIG.find(world => world.id === this.pendingUnlock.worldId);
    const modal = document.getElementById('modal-language-unlock');
    if (!worldConfig || !modal) return;

    const price = window.PREMIUM_LANGUAGE_PRICES[worldConfig.id];
    const balance = window.GameState.data.player.coins;
    const shortfall = Math.max(0, price - balance);
    document.getElementById('unlock-language-icon').textContent = worldConfig.icon;
    document.getElementById('unlock-language-name').textContent = worldConfig.name;
    const isPermanent = window.GameState.data.entitlements.permanentLanguageUnlocks[worldConfig.id] === true;
    const hasMembership = window.GameState.isMembershipActive();
    document.getElementById('unlock-language-status').textContent =
      isPermanent ? 'PERMANENTLY UNLOCKED' : (hasMembership ? 'MEMBERSHIP ACCESS' : 'LOCKED');
    document.getElementById('unlock-language-price').textContent = `${price.toLocaleString()} coins`;
    document.getElementById('unlock-language-balance').textContent = `${balance.toLocaleString()} coins`;

    const shortfallMessage = document.getElementById('unlock-language-shortfall');
    const confirmButton = document.getElementById('btn-confirm-language-unlock');
    shortfallMessage.hidden = shortfall === 0;
    shortfallMessage.textContent = shortfall === 0
      ? ''
      : `You need ${shortfall.toLocaleString()} more coins to unlock this language.`;
    confirmButton.disabled = shortfall > 0;
    confirmButton.textContent = shortfall > 0
      ? 'INSUFFICIENT COINS'
      : `CONFIRM UNLOCK · ${price.toLocaleString()} 🪙`;
    modal.classList.add('active');
  }

  confirmLanguageUnlock() {
    if (!this.pendingUnlock) return;
    const { worldId, targetAreaIdx } = this.pendingUnlock;
    const worldConfig = window.WORLDS_CONFIG.find(world => world.id === worldId);
    if (!worldConfig) {
      this.closeUnlockDialog();
      return;
    }

    if (window.GameState.data.entitlements.permanentLanguageUnlocks[worldId] === true) {
      this.closeUnlockDialog();
      this.openWorld(worldId, targetAreaIdx);
      return;
    }

    const result = window.GameState.unlockPremiumLanguage(worldId);
    if (!result.success) {
      this.renderUnlockDialog();
      if (result.reason === 'insufficient-coins') {
        const shortfall = result.shortfall.toLocaleString();
        if (window.VisualFx) {
          window.VisualFx.toast(`You need ${shortfall} more coins to unlock ${worldConfig.name}.`, '🪙', 'warning');
        }
      } else if (window.VisualFx) {
        window.VisualFx.toast(`Unable to unlock ${worldConfig.name}. Please try again.`, '⚠️', 'danger');
      }
      return;
    }

    this.closeUnlockDialog();
    if (window.VisualFx) window.VisualFx.toast(`${worldConfig.name} permanently unlocked!`, '🔓', 'success');
    this.openWorld(worldId, targetAreaIdx);
  }

  closeUnlockDialog() {
    this.pendingUnlock = null;
    const modal = document.getElementById('modal-language-unlock');
    if (modal) modal.classList.remove('active');
  }

  renderMap(worldId) {
    const worldConfig = window.WORLDS_CONFIG.find(w => w.id === worldId);
    const worldState = window.GameState.data.worlds[worldId] || { completedLevels: {}, starsEarned: 0 };
    const allWorldLevels = window.LEVELS_DATA.filter(l => l.worldId === worldId);

    // Header stats
    document.getElementById('map-world-icon').textContent = worldConfig.icon;
    document.getElementById('map-world-name').textContent = `${worldConfig.name.toUpperCase()} WORLD`;
    document.getElementById('map-stars-count').textContent = worldState.starsEarned || 0;

    const completedCount = Object.keys(worldState.completedLevels || {}).length;
    const progressPercent = Math.min(100, Math.round((completedCount / 51) * 100));
    document.getElementById('map-progress-percent').textContent = `${completedCount}/51 (${progressPercent}%)`;

    // Render Area Tabs Selector (7 Sectors)
    const areasContainer = document.getElementById('map-areas-selector');
    if (areasContainer) {
      areasContainer.innerHTML = worldConfig.areas.map((area, idx) => {
        return `
          <button class="area-tab-btn ${idx === this.currentAreaIndex ? 'active' : ''}" data-area-idx="${idx}">
            <span>${idx === 6 ? '👑' : (idx % 2 === 0 ? '⚡' : '🌱')}</span>
            <span>${area.name} (${area.range})</span>
          </button>
        `;
      }).join('');

      areasContainer.querySelectorAll('.area-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          this.currentAreaIndex = parseInt(btn.getAttribute('data-area-idx'));
          this.renderMap(worldId);
          if (window.Sound) window.Sound.playClick();
        });
      });
    }

    // Filter levels for the currently selected Area (e.g. Lv 1-8, Lv 9-16, etc.)
    const activeArea = worldConfig.areas[this.currentAreaIndex];
    const areaLevels = allWorldLevels.filter(l => l.areaId === activeArea.id || l.areaName === activeArea.name);

    // Compute active area circuit fill
    const areaCompletedCount = areaLevels.filter(l => (worldState.completedLevels[l.id] || 0) > 0).length;
    const areaProgressPct = Math.round((areaCompletedCount / Math.max(1, areaLevels.length)) * 100);
    const lineFill = document.getElementById('map-circuit-fill');
    if (lineFill) lineFill.style.width = `${areaProgressPct}%`;

    // Render nodes for this sector
    const nodesContainer = document.getElementById('map-nodes-container');
    if (!nodesContainer) return;

    let html = `
      <div class="map-node completed">
        <div class="node-circle">🏠</div>
        <div class="node-label">CHECKPOINT</div>
        <div class="node-stars">✓ ONLINE</div>
      </div>
    `;

    areaLevels.forEach((lvl, index) => {
      const starsEarned = worldState.completedLevels[lvl.id] || 0;
      const isCompleted = starsEarned > 0;
      
      // Level unlock logic:
      // Level 1 is always unlocked.
      // Any level is unlocked if preceding level was cleared.
      let isUnlocked = false;
      if (lvl.levelNumber === 1) {
        isUnlocked = true;
      } else {
        const prevLevel = allWorldLevels.find(l => l.levelNumber === lvl.levelNumber - 1);
        if (prevLevel && worldState.completedLevels[prevLevel.id] && worldState.completedLevels[prevLevel.id] > 0) {
          isUnlocked = true;
        }
      }

      // Boss levels require clearing at least preceding levels in this area
      if (lvl.mode === 'boss' && !isCompleted && !isUnlocked) {
        isUnlocked = false;
      }

      let nodeClass = 'map-node';
      if (lvl.mode === 'boss') nodeClass += ' boss';
      if (isCompleted) nodeClass += ' completed';
      else if (isUnlocked) nodeClass += ' active-current';
      else nodeClass += ' locked';

      const icon = lvl.levelNumber === 51 ? '👑' : this.getNodeIcon(lvl.mode);

      html += `
        <div class="${nodeClass}" data-level-id="${lvl.id}" data-unlocked="${isUnlocked}">
          <div class="node-circle">
            ${icon}
            ${!isUnlocked ? '<div class="node-lock-badge">🔒</div>' : ''}
            ${lvl.mode === 'boss' ? '<div class="node-boss-badge">BOSS</div>' : ''}
          </div>
          <div class="node-mission-num">LVL ${lvl.levelNumber}</div>
          <div class="node-label">${lvl.title.length > 20 ? lvl.title.substring(0, 18) + '...' : lvl.title}</div>
          <div class="node-stars">
            ${isCompleted ? '⭐'.repeat(starsEarned) : (isUnlocked ? 'READY' : 'LOCKED')}
          </div>
        </div>
      `;
    });

    nodesContainer.innerHTML = html;

    // Attach click events
    nodesContainer.querySelectorAll('.map-node[data-level-id]').forEach(node => {
      node.addEventListener('click', () => {
        const lvlId = node.getAttribute('data-level-id');
        const unlocked = node.getAttribute('data-unlocked') === 'true';

        if (unlocked) {
          const level = allWorldLevels.find(item => item.id === lvlId);
          if (level && window.BattleZone) window.BattleZone.startWorldLevel(level);
          else if (level && window.Game) window.Game.startLevel(lvlId);
        } else {
          if (window.VisualFx) {
            window.VisualFx.toast('Complete preceding missions to unlock this terminal!', '🔒', 'warning');
          }
          if (window.Sound) window.Sound.playError();
        }
      });
    });
  }

  getNodeIcon(mode) {
    switch (mode) {
      case 'completion': return '✍️';
      case 'detective': return '🔍';
      case 'glitch': return '🐛';
      case 'debug': return '🛠️';
      case 'runner': return '🏃';
      case 'builder': return '🧩';
      case 'logic': return '⚡';
      case 'concept': return '💡';
      case 'boss': return '👹';
      default: return '⚡';
    }
  }
}

window.WorldMap = new WorldMapEngine();

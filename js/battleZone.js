/**
 * GLITCH RUNNER - LOCAL BATTLE ZONE
 * A self-contained Three.js solo combat simulation that reuses existing world curricula.
 */
class BattleZoneController {
  static get STAGE_NAMES() {
    return ['Training Camp', 'Abandoned Village', 'Industrial Zone', 'Forest Battlefield', 'Command Fortress'];
  }

  constructor() {
    this.worldSelect = document.getElementById('battle-world-select');
    this.levelSelect = document.getElementById('battle-level-select');
    this.canvas = document.getElementById('battle-canvas');
    this.viewport = document.getElementById('battle-viewport');
    this.battleGame = document.getElementById('battle-game');
    this.battleSection = document.getElementById('view-battle-zone');
    this.worldMount = document.getElementById('world-game-mount');
    this.battleGameParent = this.battleGame?.parentElement || null;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.animationFrame = null;
    this.lastFrameTime = 0;
    this.matchState = 'lobby';
    this.worldId = 'javascript';
    this.levelNumber = 1;
    this.mode = 'solo';
    this.elapsed = 0;
    this.playerHealth = 100;
    this.playerMaxHealth = 100;
    this.playerShield = 0;
    this.playerKills = 0;
    this.challengeCount = 0;
    this.challengeOpen = false;
    this.selectedTerminal = null;
    this.reloadRemaining = 0;
    this.jumpRemaining = 0;
    this.shotCooldown = 0;
    this.damageCooldown = 0;
    this.zoneDamageTimer = 0;
    this.zoneRadius = 82;
    this.initialZoneRadius = 82;
    this.playerYaw = 0;
    this.playerPitch = 0;
    this.player = null;
    this.playerMesh = null;
    this.playerWeapons = {};
    this.selectedWeapon = 'carbine';
    this.enemies = [];
    this.pickups = [];
    this.terminals = [];
    this.coverMeshes = [];
    this.colliders = [];
    this.keys = new Set();
    this.progress = this.loadProgress();
    this.palette = null;
    this.lastInteraction = null;
    this.touchLook = null;
    this.pointerLockUnavailable = false;
    this.pointerLockWarningShown = false;
    this.worldEntry = false;
    this.worldMission = null;
    this.currentCodingQuestion = null;
    this.aiming = false;
    this.crouching = false;
    this.recoil = 0;

    this.populateMenu();
    this.bindEvents();
  }

  loadProgress() {
    const empty = { matches: 0, trainingRuns: 0, kills: 0, wins: 0, careerPoints: 0, worlds: {}, history: [] };
    try {
      const saved = localStorage.getItem('GLITCH_BATTLE_ZONE_PROGRESS_V1');
      if (!saved) return empty;
      const parsed = JSON.parse(saved);
      if (!parsed || typeof parsed !== 'object' || !parsed.worlds || typeof parsed.worlds !== 'object') {
        throw new TypeError('Battle Zone progress has an invalid shape.');
      }
      return {
        matches: Number.isInteger(parsed.matches) ? parsed.matches : 0,
        kills: Number.isInteger(parsed.kills) ? parsed.kills : 0,
        trainingRuns: Number.isInteger(parsed.trainingRuns) ? parsed.trainingRuns : 0,
        wins: Number.isInteger(parsed.wins) ? parsed.wins : 0,
        careerPoints: Number.isInteger(parsed.careerPoints) ? parsed.careerPoints : 0,
        worlds: Object.fromEntries(Object.entries(parsed.worlds).map(([worldId, world]) => [worldId, {
          completed: Array.isArray(world?.completed) ? world.completed.filter(level => Number.isInteger(level) && level >= 1 && level <= 50) : [],
          bestKills: Number.isInteger(world?.bestKills) && world.bestKills >= 0 ? world.bestKills : 0,
          matches: Number.isInteger(world?.matches) && world.matches >= 0 ? world.matches : 0,
          wins: Number.isInteger(world?.wins) && world.wins >= 0 ? world.wins : 0,
          kills: Number.isInteger(world?.kills) && world.kills >= 0 ? world.kills : 0
        }])),
        history: Array.isArray(parsed.history) ? parsed.history.filter(item =>
          item && typeof item.worldId === 'string' && Number.isInteger(item.mission) &&
          Number.isInteger(item.kills) && typeof item.result === 'string'
        ).slice(0, 10) : []
      };
    } catch (error) {
      console.warn('Could not read Battle Zone progress; starting with empty Battle Zone stats.', error);
      return empty;
    }
  }

  hasMissionObjectives() {
    return this.enemies.every(enemy => !enemy.alive) &&
      (!this.worldEntry || this.terminals.every(terminal => !terminal.active));
  }

  saveProgress() {
    try {
      localStorage.setItem('GLITCH_BATTLE_ZONE_PROGRESS_V1', JSON.stringify(this.progress));
    } catch (error) {
      console.error('Could not save Battle Zone progress.', error);
      if (window.VisualFx) window.VisualFx.toast('Battle Zone progress could not be saved.', '⚠️', 'warning');
    }
  }

  populateMenu() {
    if (!this.worldSelect || !this.levelSelect) return;
    this.worldSelect.replaceChildren();
    window.WORLDS_CONFIG.forEach(world => {
      const option = document.createElement('option');
      option.value = world.id;
      option.textContent = world.tier === 'premium' ? `🔒 ${world.name} · Premium` : `${world.icon} ${world.name}`;
      option.disabled = world.tier === 'premium' && !window.CodingArena?.isLanguageAccessible(world.id);
      this.worldSelect.appendChild(option);
    });

    this.levelSelect.replaceChildren();
    for (let level = 1; level <= 50; level++) {
      const option = document.createElement('option');
      option.value = String(level);
      option.textContent = this.missionLabel(level);
      this.levelSelect.appendChild(option);
    }

    this.worldSelect.addEventListener('change', () => {
      this.updateLevelOptions();
      this.updateLobbyCopy();
    });
    this.levelSelect.addEventListener('change', () => this.updateLobbyCopy());
    document.getElementById('battle-mode-select')?.addEventListener('change', event => {
      this.updateLevelOptions();
      this.updateLobbyCopy();
    });
    this.updateLevelOptions();
    this.updateLobbyCopy();
  }

  updateLevelOptions() {
    if (!this.levelSelect || !this.worldSelect) return;
    const completed = this.progress.worlds[this.worldSelect.value]?.completed || [];
    const training = document.getElementById('battle-mode-select')?.value === 'training';
    const highestUnlocked = training ? 50 : Math.min(50, Math.max(0, ...completed) + 1);
    Array.from(this.levelSelect.options).forEach(option => {
      option.disabled = Number(option.value) > highestUnlocked;
    });
    if (Number(this.levelSelect.value) > highestUnlocked) this.levelSelect.value = String(highestUnlocked || 1);
  }

  bindEvents() {
    document.getElementById('btn-map-deploy')?.addEventListener('click', () => {
      const worldId = window.WorldMap ? window.WorldMap.currentWorldId : this.worldId;
      this.open(worldId);
    });
    document.getElementById('battle-back')?.addEventListener('click', () => {
      if (window.App) window.App.showView('world-map');
    });
    document.getElementById('battle-start')?.addEventListener('click', () => this.start());
    document.getElementById('battle-pause')?.addEventListener('click', () => this.pause());
    document.getElementById('battle-resume')?.addEventListener('click', () => this.resume());
    document.getElementById('battle-restart')?.addEventListener('click', () => {
      if (this.worldEntry && this.worldMission) this.startWorldLevel(this.worldMission, true);
      else this.start();
    });
    document.getElementById('battle-exit')?.addEventListener('click', () => {
      if (this.worldEntry) this.exitWorldMission();
      else this.returnToLobby();
    });
    document.getElementById('battle-return')?.addEventListener('click', () => {
      if (this.worldEntry) {
        this.exitWorldMission();
        return;
      }
      this.returnToLobby();
      if (window.App) window.App.showView('worlds');
    });
    document.getElementById('battle-challenge-close')?.addEventListener('click', () => this.closeChallenge(true));
    document.getElementById('battle-coding-run')?.addEventListener('click', () => this.runWorldCodingChallenge(false));
    document.getElementById('battle-coding-submit')?.addEventListener('click', () => this.runWorldCodingChallenge(true));
    document.getElementById('battle-coding-reset')?.addEventListener('click', () => {
      const editor = document.getElementById('battle-coding-editor');
      if (editor && this.currentCodingQuestion) editor.value = this.currentCodingQuestion.starterCode;
    });
    document.getElementById('battle-coding-editor')?.addEventListener('keydown', event => {
      const editor = event.currentTarget;
      if (event.key === 'Tab' && editor instanceof HTMLTextAreaElement) {
        event.preventDefault();
        editor.setRangeText('  ', editor.selectionStart, editor.selectionEnd, 'end');
      } else if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.shiftKey) {
        event.preventDefault();
        this.runWorldCodingChallenge(false);
      } else if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && event.shiftKey) {
        event.preventDefault();
        this.runWorldCodingChallenge(true);
      }
    });

    window.addEventListener('keydown', event => this.onKeyDown(event));
    window.addEventListener('keyup', event => this.keys.delete(event.key.toLowerCase()));
    window.addEventListener('resize', () => this.resize());
    document.addEventListener('pointerlockchange', () => {
      if (document.pointerLockElement !== this.canvas) this.keys.clear();
    });

    if (this.canvas) {
      this.canvas.addEventListener('click', event => {
        if (this.matchState !== 'running' || this.challengeOpen) return;
        if (event.pointerType === 'touch') {
          this.shoot();
        } else if (document.pointerLockElement !== this.canvas) {
          const aim = this.screenToNdc(event.clientX, event.clientY);
          if (!this.requestAimLock(aim)) this.shoot(aim.x, aim.y);
        } else {
          this.shoot();
        }
      });
      this.canvas.addEventListener('contextmenu', event => event.preventDefault());
      this.canvas.addEventListener('mousedown', event => {
        if (this.matchState !== 'running' || this.challengeOpen || event.button !== 2) return;
        this.aiming = true;
        this.requestAimLock();
      });
      window.addEventListener('mouseup', event => {
        if (event.button === 2) this.aiming = false;
      });
      this.canvas.addEventListener('pointerdown', event => {
        if (event.pointerType === 'touch' && this.matchState === 'running') {
          this.touchLook = { id: event.pointerId, x: event.clientX, y: event.clientY };
          this.canvas.setPointerCapture?.(event.pointerId);
        }
      });
      this.canvas.addEventListener('pointermove', event => {
        if (!this.touchLook || this.touchLook.id !== event.pointerId) return;
        const dx = event.clientX - this.touchLook.x;
        const dy = event.clientY - this.touchLook.y;
        this.touchLook.x = event.clientX;
        this.touchLook.y = event.clientY;
        this.playerYaw -= dx * 0.009;
        this.playerPitch = Math.max(-0.45, Math.min(0.62, this.playerPitch - dy * 0.006));
      });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => {
        this.canvas.addEventListener(type, event => {
          if (this.touchLook && this.touchLook.id === event.pointerId) this.touchLook = null;
        });
      });
      window.addEventListener('mousemove', event => {
        if (document.pointerLockElement !== this.canvas || this.matchState !== 'running') return;
        this.playerYaw -= event.movementX * 0.0022;
        this.playerPitch = Math.max(-0.45, Math.min(0.62, this.playerPitch - event.movementY * 0.0018));
      });
    }

    document.querySelectorAll('.battle-mobile-controls [data-move]').forEach(button => {
      const key = button.dataset.move;
      button.addEventListener('pointerdown', event => {
        event.preventDefault();
        this.keys.add(key);
        button.setPointerCapture?.(event.pointerId);
      });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => {
        button.addEventListener(type, () => this.keys.delete(key));
      });
    });
    document.querySelectorAll('.battle-mobile-controls [data-action]').forEach(button => {
      button.addEventListener('pointerdown', event => {
        event.preventDefault();
        const action = button.dataset.action;
        if (action === 'shoot') this.shoot();
        else if (action === 'interact') this.interact();
        else if (action === 'jump') this.jump();
        else if (action === 'reload') this.beginReload();
        else if (action === 'weapon') this.cycleWeapon();
      });
    });
  }

  missionLabel(level) {
    const stageIndex = Math.floor((level - 1) / 10);
    const stageMission = String((level - 1) % 10 + 1).padStart(2, '0');
    return `STAGE ${stageIndex + 1} · ${BattleZoneController.STAGE_NAMES[stageIndex]} · MISSION ${stageMission}${level % 10 === 0 ? ' · BOSS DROP' : ''}`;
  }

  isCompleteChallenge(level) {
    return Boolean(level && level.question && !/^Solve the challenge to purify/i.test(level.question) &&
      Array.isArray(level.options) && level.options.length >= 2 &&
      !level.options.every(option => /^Option [A-D]$/.test(String(option))) &&
      Number.isInteger(Number(level.correctAnswer)) &&
      Number(level.correctAnswer) >= 0 && Number(level.correctAnswer) < level.options.length);
  }

  getUsableChallenges(worldId = this.worldId) {
    const world = window.WORLDS_CONFIG.find(item => item.id === worldId);
    if (!world || world.tier === 'premium' && !window.CodingArena?.isLanguageAccessible(worldId)) return [];
    return window.LEVELS_DATA.filter(level =>
      level.worldId === worldId && level.levelNumber <= 50 && this.isCompleteChallenge(level)
    );
  }

  getTerminalChallenge(missionNumber, terminalIndex) {
    if (this.worldEntry && this.worldMission) {
      if (this.worldMission.mode === 'boss' && this.worldMission.phases?.[terminalIndex]) {
        return this.worldMission.phases[terminalIndex];
      }
      return this.worldMission;
    }
    const challenges = this.getUsableChallenges();
    if (!challenges.length) return null;
    return challenges[(missionNumber - 1 + terminalIndex) % challenges.length];
  }

  updateLobbyCopy() {
    if (!this.worldSelect || !this.levelSelect) return;
    const world = window.WORLDS_CONFIG.find(item => item.id === this.worldSelect.value);
    const level = Number(this.levelSelect.value) || 1;
    const copy = document.getElementById('battle-world-description');
    const title = document.getElementById('battle-mission-title');
    if (copy && world) copy.textContent = `${world.description} Select a mission and deploy to this world’s local combat simulation.`;
    const stageName = BattleZoneController.STAGE_NAMES[Math.floor((level - 1) / 10)];
    const mission = `STAGE ${Math.floor((level - 1) / 10) + 1} · ${stageName} · MISSION ${String((level - 1) % 10 + 1).padStart(2, '0')}${level % 10 === 0 ? ' · BOSS DROP' : ''}`;
    if (title) title.textContent = document.getElementById('battle-mode-select')?.value === 'training' ? `TRAINING · ${mission}` : mission;
    const career = this.progress.worlds[this.worldSelect.value] || { completed: [], bestKills: 0 };
    const careerStats = document.getElementById('battle-career-stats');
    if (careerStats) {
      careerStats.textContent = `${career.completed.length} / 50 missions cleared · Best drop: ${career.bestKills} elims · ${this.getCareerRank()} rank (${this.progress.careerPoints} pts) · ${this.progress.matches} drops`;
    }
    const history = document.getElementById('battle-match-history');
    if (history) {
      history.replaceChildren();
      this.progress.history.slice(0, 5).forEach(match => {
        const row = document.createElement('li');
        const label = document.createElement('span');
        const result = document.createElement('strong');
        const worldConfig = window.WORLDS_CONFIG.find(item => item.id === match.worldId);
        label.textContent = `${worldConfig ? worldConfig.name : match.worldId} · M${String(match.mission).padStart(2, '0')} · ${match.kills} elims`;
        result.textContent = match.result;
        row.append(label, result);
        history.appendChild(row);
      });
    }
  }

  getCareerRank() {
    const points = this.progress.careerPoints;
    if (points >= 3000) return 'LEGEND';
    if (points >= 1500) return 'ELITE';
    if (points >= 750) return 'VANGUARD';
    if (points >= 250) return 'ROOKIE';
    return 'CADET';
  }

  open(worldId = 'javascript') {
    const config = window.WORLDS_CONFIG.find(item => item.id === worldId);
    if (!config) {
      this.showError(`Unknown programming world: ${worldId}`);
      return;
    }
    if (config.tier === 'premium' && !window.CodingArena?.isLanguageAccessible(worldId)) {
      if (window.App) window.App.showView('coding-arena');
      if (window.CodingArena) window.CodingArena.showUpgrade({ label: config.name });
      return;
    }

    if (this.matchState === 'paused' && worldId === this.worldId) {
      document.getElementById('battle-lobby').hidden = true;
      document.getElementById('battle-game').hidden = false;
      if (window.App) window.App.showView('battle-zone');
      return;
    }
    if (this.matchState === 'running' || this.matchState === 'paused') this.returnToLobby();
    this.worldId = worldId;
    this.worldSelect.value = worldId;
    this.updateLevelOptions();
    document.getElementById('battle-lobby').hidden = false;
    document.getElementById('battle-game').hidden = true;
    document.getElementById('battle-error').hidden = true;
    if (window.App) window.App.showView('battle-zone');
    this.updateLobbyCopy();
  }

  start() {
    const world = window.WORLDS_CONFIG.find(item => item.id === this.worldSelect.value);
    const levelNumber = Number(this.levelSelect.value);
    const mode = document.getElementById('battle-mode-select').value;
    const completed = this.progress.worlds[world?.id]?.completed || [];
    const highestUnlocked = mode === 'training' ? 50 : Math.min(50, Math.max(0, ...completed) + 1);
    if (!world || world.tier === 'premium' && !window.CodingArena?.isLanguageAccessible(world.id)) {
      this.showError('This world is locked. Premium access could not be verified.');
      return;
    }
    if (!Number.isInteger(levelNumber) || levelNumber < 1 || levelNumber > highestUnlocked) {
      this.showError(`Complete earlier missions to unlock mission ${Math.min(50, highestUnlocked + 1)}.`);
      return;
    }
    if (!window.THREE || !this.canvas || !this.viewport) {
      this.showError('The local 3D renderer is unavailable. Check that the bundled Three.js script loaded.');
      return;
    }

    this.worldEntry = false;
    this.worldMission = null;
    this.startPreparedMatch(world, levelNumber, mode, false);
  }

  startWorldLevel(level, restarting = false) {
    const world = window.WORLDS_CONFIG.find(item => item.id === level?.worldId);
    if (!world || !window.LEVELS_DATA.includes(level) || !this.worldMount) {
      this.reportWorldError('This World mission is unavailable.');
      return false;
    }
    if (world.tier === 'premium' && !window.CodingArena?.isLanguageAccessible(world.id)) {
      if (window.App) window.App.showView('coding-arena');
      if (window.CodingArena) window.CodingArena.showUpgrade({ label: world.name });
      return false;
    }
    if (!Number.isInteger(level.levelNumber) || level.levelNumber < 1 || level.levelNumber > 51) {
      this.reportWorldError('This World mission has an invalid level number.');
      return false;
    }
    const completed = window.GameState.data.worlds[world.id]?.completedLevels || {};
    const previous = window.LEVELS_DATA.find(item =>
      item.worldId === world.id && item.levelNumber === level.levelNumber - 1
    );
    const unlocked = level.levelNumber === 1 || Boolean(previous && completed[previous.id] > 0);
    if (!unlocked) {
      if (window.VisualFx) window.VisualFx.toast('Complete the previous mission to deploy here.', '🔒', 'warning');
      return false;
    }
    if (!window.THREE || !this.canvas || !this.viewport) {
      this.reportWorldError('The local 3D renderer is unavailable. Check that the bundled Three.js script loaded.');
      return false;
    }
    if (this.matchState === 'running' || this.matchState === 'paused') this.returnToLobby();

    this.worldEntry = true;
    this.worldMission = level;
    if (this.battleGame.parentElement !== this.worldMount) this.worldMount.appendChild(this.battleGame);
    this.battleGame.classList.add('world-mission-game');
    this.worldMount.hidden = false;
    document.getElementById('view-arena').classList.add('world-battle-active');
    document.getElementById('battle-lobby').hidden = true;
    document.getElementById('battle-game').hidden = false;
    document.getElementById('battle-overlay').hidden = true;
    document.getElementById('battle-challenge').hidden = true;
    document.getElementById('battle-world-badge').textContent = world.name.toUpperCase();
    document.getElementById('battle-mode-badge').textContent = `WORLD MISSION ${String(level.levelNumber).padStart(2, '0')}`;
    if (window.App) window.App.showView('arena');
    this.startPreparedMatch(world, level.levelNumber, 'solo', true);
    return true;
  }

  startPreparedMatch(world, levelNumber, mode, worldEntry) {
    this.worldEntry = worldEntry;
    this.mode = mode;
    this.worldId = world.id;
    this.levelNumber = levelNumber;
    this.matchState = 'running';
    this.elapsed = 0;
    this.playerHealth = 100;
    this.playerMaxHealth = worldEntry ? 150 : 100;
    if (worldEntry) this.playerHealth = this.playerMaxHealth;
    this.playerShield = 0;
    this.playerKills = 0;
    this.challengeCount = 0;
    this.challengeOpen = false;
    this.selectedTerminal = null;
    this.reloadRemaining = 0;
    this.jumpRemaining = 0;
    this.shotCooldown = 0;
    this.damageCooldown = 0;
    this.zoneDamageTimer = 0;
    this.zoneRadius = this.initialZoneRadius;
    this.playerYaw = 0;
    this.playerPitch = 0;
    this.lastInteraction = null;
    this.selectedWeapon = 'carbine';
    this.playerWeapons = {
      carbine: { name: 'ASSAULT RIFLE', damage: 34, interval: 0.2, magSize: 30, ammo: 30, reserve: 120, range: 82, spread: 0.006, pellets: 1, unlocked: true },
      smg: { name: 'SMG', damage: 21, interval: 0.095, magSize: 36, ammo: 36, reserve: 144, range: 48, spread: 0.014, pellets: 1, unlocked: true },
      scatter: { name: 'SHOTGUN', damage: 15, interval: 0.78, magSize: 8, ammo: 0, reserve: 0, range: 25, spread: 0.065, pellets: 6, unlocked: false },
      precision: { name: 'SNIPER RIFLE', damage: 85, interval: 1.05, magSize: 5, ammo: 0, reserve: 0, range: 110, spread: 0.001, pellets: 1, unlocked: false },
      pistol: { name: 'PISTOL', damage: 24, interval: 0.32, magSize: 12, ammo: 12, reserve: 60, range: 42, spread: 0.009, pellets: 1, unlocked: true }
    };
    this.aiming = false;
    this.crouching = false;
    this.recoil = 0;
    this.keys.clear();

    try {
      this.buildScene(world);
    } catch (error) {
      if (this.worldEntry) this.exitWorldMission();
      else this.returnToLobby();
      if (worldEntry) this.reportWorldError(`Could not initialize the World mission: ${error.message}`);
      this.showError(`Could not initialize the Battle Zone: ${error.message}`);
      console.error('Battle Zone renderer initialization failed.', error);
      return;
    }

    document.getElementById('battle-lobby').hidden = true;
    document.getElementById('battle-game').hidden = false;
    document.getElementById('battle-overlay').hidden = true;
    document.getElementById('battle-challenge').hidden = true;
    document.getElementById('battle-error').hidden = true;
    document.getElementById('battle-world-badge').textContent = world.name.toUpperCase();
    document.getElementById('battle-mode-badge').textContent = worldEntry
      ? `${world.name.toUpperCase()} · MISSION ${String(levelNumber).padStart(2, '0')}`
      : this.mode === 'training' ? 'TRAINING' : 'SOLO DROP';
    document.getElementById('battle-objective-progress').textContent = this.mode === 'training'
      ? 'Practice aim and movement. Training does not award match rewards.'
      : worldEntry
        ? `${this.worldMission.title} · clear the field terminal and eliminate the hostiles.`
        : 'Eliminate rival bots, clear code terminals, and stay inside the safe zone.';
    this.updateHUD();
    this.resize();
    if (this.animationFrame === null) {
      this.lastFrameTime = performance.now();
      this.animationFrame = requestAnimationFrame(time => this.animate(time));
    }
  }

  buildScene(world) {
    if (this.renderer) {
      this.skyTexture?.dispose();
      this.scene?.traverse(object => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach(material => {
            material.map?.dispose();
            material.dispose();
          });
        }
      });
      this.renderer.dispose();
      this.renderer.renderLists?.dispose();
    }
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputEncoding = THREE.sRGBEncoding;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1;

    const themes = {
      javascript: { sky: 0x091526, ground: 0x182d39, accent: 0x40e5c1, fog: 0x0b1826 },
      python: { sky: 0x0b1920, ground: 0x1d332d, accent: 0x77d889, fog: 0x0d211e },
      c: { sky: 0x170f22, ground: 0x30243a, accent: 0xbc77ff, fog: 0x1a1128 },
      java: { sky: 0x21130c, ground: 0x383029, accent: 0xffa75e, fog: 0x22160e },
      html: { sky: 0x081b2a, ground: 0x1b3940, accent: 0x57dfff, fog: 0x0a1e2c },
      cpp: { sky: 0x141b2a, ground: 0x28313b, accent: 0x8fa9ff, fog: 0x121c2b },
      csharp: { sky: 0x17132a, ground: 0x302642, accent: 0xc28dff, fog: 0x1b1530 },
      go: { sky: 0x071c25, ground: 0x183942, accent: 0x70e7ff, fog: 0x09212c },
      ruby: { sky: 0x210f18, ground: 0x3d222d, accent: 0xff718b, fog: 0x24121b },
      swift: { sky: 0x1b1525, ground: 0x342b3b, accent: 0xff9a78, fog: 0x1c1626 }
    };
    const stages = [
      { sky: 0x91b7cb, ground: 0x53634d, fog: 0xa9c3c9 },
      { sky: 0x9ab1bd, ground: 0x6a604b, fog: 0xb5c1bd },
      { sky: 0x929aa1, ground: 0x4b5556, fog: 0xaeb8b8 },
      { sky: 0x83a5a0, ground: 0x354c3f, fog: 0x9aada3 },
      { sky: 0x8fa0b7, ground: 0x48515b, fog: 0xa6b1bc }
    ];
    const stageIndex = Math.min(4, Math.floor((this.levelNumber - 1) / 10));
    this.biomeIndex = stageIndex;
    this.palette = { ...(themes[world.id] || themes.javascript), ...stages[stageIndex] };
    this.scene = new THREE.Scene();
    const skyCanvas = document.createElement('canvas');
    skyCanvas.width = 512;
    skyCanvas.height = 256;
    const skyContext = skyCanvas.getContext('2d');
    const skyGradient = skyContext.createLinearGradient(0, 0, 0, skyCanvas.height);
    skyGradient.addColorStop(0, `#${this.palette.sky.toString(16).padStart(6, '0')}`);
    skyGradient.addColorStop(1, `#${this.palette.fog.toString(16).padStart(6, '0')}`);
    skyContext.fillStyle = skyGradient;
    skyContext.fillRect(0, 0, skyCanvas.width, skyCanvas.height);
    this.skyTexture = new THREE.CanvasTexture(skyCanvas);
    this.skyTexture.encoding = THREE.sRGBEncoding;
    this.scene.background = this.skyTexture;
    this.scene.fog = new THREE.Fog(this.palette.fog, 72, 180);
    this.camera = new THREE.PerspectiveCamera(68, 1, 0.1, 240);
    this.cameraOrigin = new THREE.Vector3();
    this.desiredCameraPosition = new THREE.Vector3();
    this.cameraRay = new THREE.Vector3();
    this.cameraLookTarget = new THREE.Vector3();
    this.desiredCameraLookTarget = new THREE.Vector3();

    const ambient = new THREE.HemisphereLight(0xd9efff, 0x253126, 0.9);
    this.scene.add(ambient);
    const sun = new THREE.DirectionalLight(0xffe7c2, 1.55);
    sun.position.set(-38, 55, -28);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -100;
    sun.shadow.camera.right = 100;
    sun.shadow.camera.top = 100;
    sun.shadow.camera.bottom = -100;
    sun.shadow.bias = -0.0004;
    this.scene.add(sun);
    const sunDisc = new THREE.Mesh(
      new THREE.SphereGeometry(5, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xffe1a3 })
    );
    sunDisc.position.set(-72, 62, -105);
    this.scene.add(sunDisc);

    const groundCanvas = document.createElement('canvas');
    groundCanvas.width = groundCanvas.height = 256;
    const groundContext = groundCanvas.getContext('2d');
    const groundHex = `#${this.palette.ground.toString(16).padStart(6, '0')}`;
    groundContext.fillStyle = groundHex;
    groundContext.fillRect(0, 0, 256, 256);
    let textureSeed = this.levelNumber * 2654435761 + this.biomeIndex * 101;
    const random = () => {
      textureSeed = (textureSeed * 1664525 + 1013904223) >>> 0;
      return textureSeed / 4294967296;
    };
    for (let index = 0; index < 5200; index++) {
      const shade = random() > 0.5 ? 'rgba(202, 207, 166, 0.1)' : 'rgba(18, 31, 27, 0.12)';
      groundContext.fillStyle = shade;
      groundContext.fillRect(random() * 256, random() * 256, 1 + random() * 3, 1 + random() * 2);
    }
    const groundTexture = new THREE.CanvasTexture(groundCanvas);
    groundTexture.encoding = THREE.sRGBEncoding;
    groundTexture.wrapS = groundTexture.wrapT = THREE.RepeatWrapping;
    groundTexture.repeat.set(12, 12);
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(190, 190),
      new THREE.MeshStandardMaterial({ map: groundTexture, color: 0xffffff, roughness: 0.96, metalness: 0.02 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.08;
    ground.receiveShadow = true;
    this.scene.add(ground);

    this.coverMeshes = [];
    this.colliders = [];
    this.addCover(0, -88, 180, 2, 8, 0x152336);
    this.addCover(0, 88, 180, 2, 8, 0x152336);
    this.addCover(-88, 0, 2, 180, 8, 0x152336);
    this.addCover(88, 0, 2, 180, 8, 0x152336);

    const buildingLayouts = [
      [
        [-35, -34, 15, 13, 9], [-5, -43, 19, 12, 12], [34, -38, 14, 18, 10],
        [-51, -4, 13, 20, 8], [-27, 13, 18, 11, 11], [24, 2, 15, 18, 12],
        [51, 18, 13, 16, 9], [-43, 45, 19, 12, 10], [-6, 47, 17, 18, 13],
        [37, 49, 18, 13, 8], [5, -12, 9, 8, 5], [60, -53, 12, 14, 7]
      ],
      [
        [-48, -42, 14, 12, 6], [-27, -48, 17, 13, 7], [34, -51, 16, 11, 6],
        [52, -35, 14, 15, 8], [-55, 16, 18, 12, 7], [-34, 39, 13, 18, 8],
        [-4, 48, 16, 13, 7], [43, 45, 17, 12, 6], [60, 18, 13, 20, 9],
        [35, 5, 11, 10, 5], [-49, -4, 12, 11, 6], [8, -57, 20, 11, 7]
      ],
      [
        [-50, -45, 23, 17, 15], [-12, -48, 27, 16, 13], [43, -42, 21, 24, 16],
        [-57, -4, 17, 28, 18], [-36, 28, 24, 18, 12], [20, 8, 25, 19, 17],
        [55, 20, 17, 22, 14], [-48, 54, 22, 16, 12], [3, 52, 28, 20, 16],
        [45, 56, 21, 15, 13], [65, -62, 16, 17, 12], [-6, 18, 12, 11, 7]
      ],
      [
        [-59, -41, 12, 16, 8], [-33, -57, 14, 12, 7], [34, -58, 15, 12, 7],
        [61, -37, 13, 17, 9], [-61, 13, 17, 13, 8], [-38, 45, 13, 16, 8],
        [0, 56, 18, 14, 9], [48, 42, 17, 14, 8], [67, 10, 12, 18, 8],
        [30, 4, 12, 10, 6], [-8, -34, 13, 11, 7], [-63, 56, 17, 13, 8]
      ],
      [
        [-53, -53, 23, 18, 18], [-11, -57, 30, 18, 22], [44, -51, 24, 20, 17],
        [-61, -9, 19, 26, 16], [58, -3, 21, 25, 18], [-49, 43, 26, 18, 17],
        [3, 54, 28, 21, 19], [52, 45, 22, 20, 17], [-4, -20, 17, 12, 9],
        [33, 20, 16, 14, 10], [-69, -62, 15, 17, 12], [70, 62, 15, 17, 12]
      ]
    ];
    const buildings = buildingLayouts[this.biomeIndex];
    buildings.forEach(([x, z, width, depth, height], index) => {
      this.addBuilding(x, z, width, depth, height, index);
    });
    this.addRoadNetwork();
    this.addVegetation(random);
    this.addBattlefieldProps(random);

    this.addZoneRing();
    this.createPlayer();
    this.createTerminals();
    this.createPickups();
    this.createEnemies();
    this.resize();
  }

  addBuilding(x, z, width, depth, height, index) {
    const wallMaterial = new THREE.MeshStandardMaterial({
      color: [0x8d897b, 0x777c79, 0x6a706f, 0x6b7563, 0x636c78][this.biomeIndex],
      roughness: 0.88
    });
    const trimMaterial = new THREE.MeshStandardMaterial({
      color: index % 2 ? 0xb5b4a8 : 0x4b555c,
      roughness: 0.72,
      metalness: 0.14
    });
    const glassMaterial = new THREE.MeshStandardMaterial({
      color: this.palette.accent,
      emissive: this.palette.accent,
      emissiveIntensity: 0.24,
      transparent: true,
      opacity: 0.75,
      roughness: 0.22,
      metalness: 0.38
    });
    const doorMaterial = new THREE.MeshStandardMaterial({ color: 0x342b23, roughness: 0.9 });
    const wallThickness = 0.45;
    const doorWidth = 2.2;
    const addWall = (w, h, d, px, py, pz) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMaterial);
      mesh.position.set(px, py, pz);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.scene.add(mesh);
      this.coverMeshes.push(mesh);
      this.colliders.push({ x: px, z: pz, halfWidth: w / 2 + 0.55, halfDepth: d / 2 + 0.55 });
      return mesh;
    };

    addWall(width, height, wallThickness, x, height / 2, z - depth / 2);
    addWall(wallThickness, height, depth, x - width / 2, height / 2, z);
    addWall(wallThickness, height, depth, x + width / 2, height / 2, z);
    const frontSegment = (width - doorWidth) / 2;
    addWall(frontSegment, height, wallThickness, x - (width + doorWidth) / 4, height / 2, z + depth / 2);
    addWall(frontSegment, height, wallThickness, x + (width + doorWidth) / 4, height / 2, z + depth / 2);
    addWall(doorWidth, 0.55, wallThickness, x, height - 0.275, z + depth / 2);

    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(width - 1, 0.18, depth - 1),
      new THREE.MeshStandardMaterial({ color: 0x625c50, roughness: 0.95 })
    );
    floor.position.set(x, 0.02, z);
    floor.receiveShadow = true;
    this.scene.add(floor);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.9, 0.5, depth + 0.9),
      trimMaterial
    );
    roof.position.set(x, height + 0.22, z);
    roof.castShadow = true;
    roof.receiveShadow = true;
    this.scene.add(roof);
    this.coverMeshes.push(roof);

    const door = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.8, 0.12), doorMaterial);
    door.position.set(x, 1.42, z + depth / 2 - 0.24);
    this.scene.add(door);
    for (const side of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.1, 0.3), trimMaterial);
      post.position.set(x + side * 1.16, 1.55, z + depth / 2 + 0.08);
      this.scene.add(post);
    }

    const floors = Math.max(1, Math.floor(height / 4.2));
    for (let floorIndex = 0; floorIndex < floors; floorIndex++) {
      const windowY = 2.35 + floorIndex * 3.25;
      if (windowY > height - 1.4) continue;
      for (const side of [-1, 1]) {
        const window = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.12, 0.1), glassMaterial);
        window.position.set(x + side * width * 0.28, windowY, z + depth / 2 + 0.25);
        this.scene.add(window);
        const sill = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.12, 0.32), trimMaterial);
        sill.position.set(window.position.x, windowY - 0.66, z + depth / 2 + 0.31);
        this.scene.add(sill);
      }
      if (width > 13) {
        const sideWindow = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.12, 1.55), glassMaterial);
        sideWindow.position.set(x + width / 2 + 0.25, windowY, z);
        this.scene.add(sideWindow);
      }
    }

    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(Math.min(width * 0.58, 5.8), 0.62, 0.14),
      new THREE.MeshStandardMaterial({
        color: 0x172536,
        emissive: this.palette.accent,
        emissiveIntensity: 0.3,
        metalness: 0.35
      })
    );
    sign.position.set(x, height - 1.05, z + depth / 2 + 0.32);
    this.scene.add(sign);
  }

  addRoadNetwork() {
    const roadMaterial = new THREE.MeshStandardMaterial({ color: 0x32383a, roughness: 0.96 });
    const roadAcross = new THREE.Mesh(new THREE.PlaneGeometry(190, 13), roadMaterial);
    roadAcross.rotation.x = -Math.PI / 2;
    roadAcross.position.y = 0.008;
    this.scene.add(roadAcross);
    const roadLong = new THREE.Mesh(new THREE.PlaneGeometry(13, 190), roadMaterial);
    roadLong.rotation.x = -Math.PI / 2;
    roadLong.position.y = 0.009;
    this.scene.add(roadLong);

    const stripeMaterial = new THREE.MeshBasicMaterial({ color: 0xe4d4a7, transparent: true, opacity: 0.58 });
    for (let offset = -82; offset <= 82; offset += 12) {
      const stripeA = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 4.5), stripeMaterial);
      stripeA.position.set(0, 0.045, offset);
      this.scene.add(stripeA);
      const stripeB = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.025, 0.16), stripeMaterial);
      stripeB.position.set(offset, 0.045, 0);
      this.scene.add(stripeB);
    }
  }

  addVegetation(random) {
    const trunkMaterial = new THREE.MeshStandardMaterial({ color: this.biomeIndex === 3 ? 0x493a2d : 0x594333, roughness: 0.92 });
    const leafColors = this.biomeIndex === 3 ? [0x24483d, 0x315c47, 0x3b674d] : [0x435a3e, 0x536849, 0x65764d];
    for (let index = 0; index < 34; index++) {
      const angle = random() * Math.PI * 2;
      const radius = 48 + random() * 34;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const scale = 0.72 + random() * 0.78;
      const tree = new THREE.Group();
      const trunkHeight = 2.1 * scale;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.23 * scale, 0.36 * scale, trunkHeight, 7), trunkMaterial);
      trunk.position.y = trunkHeight / 2;
      trunk.castShadow = true;
      tree.add(trunk);
      if (this.biomeIndex === 3) {
        for (let layer = 0; layer < 3; layer++) {
          const bough = new THREE.Mesh(
            new THREE.ConeGeometry((1.5 - layer * 0.23) * scale, 2.2 * scale, 7),
            new THREE.MeshStandardMaterial({ color: leafColors[(index + layer) % leafColors.length], roughness: 0.94 })
          );
          bough.position.y = trunkHeight + layer * 0.92 * scale;
          bough.castShadow = true;
          tree.add(bough);
        }
      } else {
        for (let cluster = 0; cluster < 4; cluster++) {
          const crown = new THREE.Mesh(
            new THREE.IcosahedronGeometry(1.1 * scale, 1),
            new THREE.MeshStandardMaterial({ color: leafColors[(index + cluster) % leafColors.length], roughness: 0.94 })
          );
          crown.position.set((random() - 0.5) * scale, trunkHeight + 0.9 * scale + random() * 0.5, (random() - 0.5) * scale);
          crown.castShadow = true;
          tree.add(crown);
        }
      }
      tree.position.set(x, 0, z);
      tree.rotation.y = random() * Math.PI;
      this.scene.add(tree);
      this.colliders.push({ x, z, halfWidth: 0.52 * scale, halfDepth: 0.52 * scale });
    }
  }

  addBattlefieldProps(random) {
    const rockMaterial = new THREE.MeshStandardMaterial({ color: this.biomeIndex === 1 ? 0x76694e : 0x626760, roughness: 1 });
    for (let index = 0; index < 22; index++) {
      const x = (random() - 0.5) * 150;
      const z = (random() - 0.5) * 150;
      if (Math.abs(x) < 18 && Math.abs(z) < 18) continue;
      if (this.colliders.some(box => Math.abs(x - box.x) < box.halfWidth + 2 && Math.abs(z - box.z) < box.halfDepth + 2)) continue;
      const scale = 0.55 + random() * 1.25;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(scale, 0), rockMaterial);
      rock.position.set(x, scale * 0.48, z);
      rock.rotation.set(random() * 0.3, random() * Math.PI, random() * 0.3);
      rock.castShadow = true;
      rock.receiveShadow = true;
      this.scene.add(rock);
      this.colliders.push({ x, z, halfWidth: scale * 0.82, halfDepth: scale * 0.82 });
      this.coverMeshes.push(rock);
    }

    const hillMaterial = new THREE.MeshStandardMaterial({ color: this.palette.ground, roughness: 1 });
    [[-92, -18], [-96, 47], [91, -56], [98, 21], [-15, 96], [48, 94]].forEach(([x, z], index) => {
      const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), hillMaterial);
      hill.scale.set(16 + index % 3 * 4, 6 + index % 2 * 2, 23 + index % 2 * 4);
      hill.position.set(x, -5.2, z);
      hill.receiveShadow = true;
      this.scene.add(hill);
    });

    const vehiclePositions = [[-63, -24], [66, 6], [4, 72]];
    vehiclePositions.forEach(([x, z], index) => {
      const vehicle = new THREE.Group();
      const paint = new THREE.MeshStandardMaterial({
        color: [0x465547, 0x6a604b, 0x3b4a53][this.biomeIndex % 3],
        roughness: 0.72,
        metalness: 0.28
      });
      const glass = new THREE.MeshStandardMaterial({ color: 0x253b46, metalness: 0.62, roughness: 0.22 });
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.78, 5.8), paint);
      chassis.position.y = 1.12;
      chassis.castShadow = true;
      vehicle.add(chassis);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.85, 1.18, 2.5), paint);
      cabin.position.set(0, 2.02, -0.48);
      cabin.castShadow = true;
      vehicle.add(cabin);
      for (const side of [-1, 1]) {
        const window = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.68, 1.75), glass);
        window.position.set(side * 1.47, 2.12, -0.42);
        vehicle.add(window);
        for (const axle of [-2, 1.9]) {
          const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.45, 12), new THREE.MeshStandardMaterial({ color: 0x1d2426, roughness: 0.92 }));
          wheel.rotation.z = Math.PI / 2;
          wheel.position.set(side * 1.78, 0.68, axle);
          wheel.castShadow = true;
          vehicle.add(wheel);
        }
        const headlight = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.08), new THREE.MeshStandardMaterial({ color: 0xe8dcb5, emissive: 0x8f7952, emissiveIntensity: 0.15 }));
        headlight.position.set(side * 1.12, 1.25, 2.94);
        vehicle.add(headlight);
      }
      vehicle.position.set(x, 0, z);
      vehicle.rotation.y = index * 0.86;
      this.scene.add(vehicle);
      this.colliders.push({ x, z, halfWidth: 2.2, halfDepth: 3.2 });
      this.coverMeshes.push(chassis, cabin);
    });

    const dustPositions = new Float32Array(180 * 3);
    for (let index = 0; index < dustPositions.length; index += 3) {
      dustPositions[index] = (random() - 0.5) * 170;
      dustPositions[index + 1] = 0.8 + random() * 7;
      dustPositions[index + 2] = (random() - 0.5) * 170;
    }
    const dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    this.dustParticles = new THREE.Points(
      dustGeometry,
      new THREE.PointsMaterial({ color: 0xdce5d5, size: 0.12, transparent: true, opacity: 0.2, depthWrite: false })
    );
    this.scene.add(this.dustParticles);
  }

  addCover(x, z, width, depth, height, color) {
    const material = new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0.25 });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
    mesh.position.set(x, height / 2, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.scene.add(mesh);
    this.coverMeshes.push(mesh);
    this.colliders.push({ x, z, halfWidth: width / 2 + 0.8, halfDepth: depth / 2 + 0.8 });
  }

  createHumanoid({ enemy = false, boss = false, training = false } = {}) {
    const group = new THREE.Group();
    const rig = { leftLeg: null, rightLeg: null, leftArm: null, rightArm: null, weapon: null, muzzle: null, gait: 0 };
    const bodyColor = enemy ? (boss ? 0x48445f : training ? 0x455a61 : 0x484f50) : 0x293746;
    const armor = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.72, metalness: 0.24 });
    const cloth = new THREE.MeshStandardMaterial({ color: enemy ? 0x46514a : 0x394535, roughness: 0.94 });
    const plate = new THREE.MeshStandardMaterial({ color: enemy && !training ? 0x5e4141 : 0x4b5c62, roughness: 0.58, metalness: 0.25 });
    const skin = new THREE.MeshStandardMaterial({ color: enemy ? 0x8d796c : 0xb88b71, roughness: 0.92 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1d2528, roughness: 0.7, metalness: 0.2 });
    const visor = new THREE.MeshStandardMaterial({
      color: boss ? 0xffa864 : this.palette.accent,
      emissive: boss ? 0xd6532d : this.palette.accent,
      emissiveIntensity: 0.62,
      metalness: 0.45,
      roughness: 0.24
    });
    const addSphere = (parent, material, position, scale, detail = 12) => {
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, detail, Math.max(8, detail - 2)), material);
      mesh.position.set(position[0], position[1], position[2]);
      mesh.scale.set(scale[0], scale[1], scale[2]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };
    const addBox = (parent, material, size, position) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), material);
      mesh.position.set(position[0], position[1], position[2]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };
    const addLimb = (parent, material, radius, length) => {
      const limb = new THREE.Group();
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.82, radius, length, 9), material);
      shaft.position.y = -length / 2;
      shaft.castShadow = true;
      shaft.receiveShadow = true;
      limb.add(shaft);
      addSphere(limb, material, [0, -length, 0], [radius * 0.86, radius * 0.9, radius * 0.86], 10);
      parent.add(limb);
      return limb;
    };

    addSphere(group, cloth, [0, 0.83, 0], [0.3, 0.24, 0.21]);
    addSphere(group, armor, [0, 1.27, 0], [0.38, 0.5, 0.25]);
    addSphere(group, plate, [0, 1.31, 0.2], [0.33, 0.35, 0.13]);
    addBox(group, dark, [0.055, 0.76, 0.045], [-0.17, 1.26, 0.31]);
    addBox(group, dark, [0.055, 0.76, 0.045], [0.17, 1.26, 0.31]);
    for (let pouch = 0; pouch < 3; pouch++) {
      addBox(group, armor, [0.14, 0.14, 0.12], [-0.19 + pouch * 0.19, 1.08, 0.31]);
    }
    addBox(group, dark, [0.42, 0.34, 0.2], [0, 1.37, -0.24]);
    addSphere(group, skin, [0, 1.79, 0.015], [0.21, 0.26, 0.2], 14);
    addSphere(group, armor, [0, 1.91, -0.01], [0.25, 0.17, 0.24], 12);
    addBox(group, visor, [0.27, 0.075, 0.065], [0, 1.81, 0.2]);
    addBox(group, dark, [0.16, 0.07, 0.05], [0, 1.68, 0.19]);

    rig.leftLeg = new THREE.Group();
    rig.leftLeg.position.set(-0.17, 0.77, 0);
    group.add(rig.leftLeg);
    const leftLowerLeg = addLimb(rig.leftLeg, cloth, 0.13, 0.42);
    leftLowerLeg.position.y = -0.41;
    addSphere(rig.leftLeg, plate, [0, -0.44, 0.015], [0.15, 0.16, 0.15], 10);
    addBox(rig.leftLeg, dark, [0.26, 0.14, 0.38], [0, -0.76, 0.1]);

    rig.rightLeg = new THREE.Group();
    rig.rightLeg.position.set(0.17, 0.77, 0);
    group.add(rig.rightLeg);
    const rightLowerLeg = addLimb(rig.rightLeg, cloth, 0.13, 0.42);
    rightLowerLeg.position.y = -0.41;
    addSphere(rig.rightLeg, plate, [0, -0.44, 0.015], [0.15, 0.16, 0.15], 10);
    addBox(rig.rightLeg, dark, [0.26, 0.14, 0.38], [0, -0.76, 0.1]);

    rig.leftArm = new THREE.Group();
    rig.leftArm.position.set(-0.36, 1.52, 0);
    group.add(rig.leftArm);
    addSphere(rig.leftArm, plate, [0, 0, 0], [0.19, 0.19, 0.2], 10);
    addLimb(rig.leftArm, cloth, 0.12, 0.43);
    const leftForearm = addLimb(rig.leftArm, plate, 0.105, 0.38);
    leftForearm.position.set(0, -0.42, 0.06);
    addSphere(rig.leftArm, dark, [0, -0.83, 0.14], [0.11, 0.1, 0.12], 10);

    rig.rightArm = new THREE.Group();
    rig.rightArm.position.set(0.36, 1.52, 0);
    group.add(rig.rightArm);
    addSphere(rig.rightArm, plate, [0, 0, 0], [0.19, 0.19, 0.2], 10);
    addLimb(rig.rightArm, cloth, 0.12, 0.43);
    const rightForearm = addLimb(rig.rightArm, plate, 0.105, 0.38);
    rightForearm.position.set(0, -0.42, 0.06);
    addSphere(rig.rightArm, dark, [0, -0.83, 0.14], [0.11, 0.1, 0.12], 10);
    rig.leftArm.rotation.x = -0.95;
    rig.rightArm.rotation.x = -0.75;

    const pack = addBox(group, armor, [0.44, 0.56, 0.22], [0, 1.38, -0.34]);
    pack.rotation.x = -0.05;
    const shoulderPad = addSphere(group, plate, [0.37, 1.48, 0], [0.2, 0.16, 0.23], 10);
    shoulderPad.material = plate;
    addSphere(group, plate, [-0.37, 1.48, 0], [0.2, 0.16, 0.23], 10);

    rig.weapon = new THREE.Group();
    rig.weapon.position.set(0.48, 1.05, 0.62);
    group.add(rig.weapon);
    const muzzle = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffd38b, transparent: true, opacity: 0.85 })
    );
    muzzle.position.set(0, 0, 1.02);
    muzzle.visible = false;
    rig.weapon.add(muzzle);
    rig.muzzle = muzzle;
    group.userData.rig = rig;
    group.userData.armorMaterials = { armor, plate, visor };
    group.scale.setScalar(boss ? 1.18 : 1);
    return group;
  }

  createWeaponModel(name) {
    const weapon = new THREE.Group();
    const frame = new THREE.MeshStandardMaterial({ color: 0x303a3e, metalness: 0.68, roughness: 0.38 });
    const grip = new THREE.MeshStandardMaterial({ color: 0x171d1e, roughness: 0.82 });
    const sight = new THREE.MeshStandardMaterial({
      color: this.palette.accent,
      emissive: this.palette.accent,
      emissiveIntensity: 0.35,
      metalness: 0.45
    });
    const scale = name === 'pistol' ? 0.62 : name === 'precision' ? 1.22 : name === 'scatter' ? 1.05 : name === 'smg' ? 0.82 : 1;
    const receiverLength = name === 'pistol' ? 0.42 : name === 'precision' ? 0.78 : 0.58;
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.17, receiverLength), frame);
    receiver.castShadow = true;
    weapon.add(receiver);
    const barrelLength = name === 'scatter' ? 0.56 : name === 'pistol' ? 0.28 : name === 'precision' ? 0.98 : 0.62;
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, barrelLength, 9), frame);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.02, receiverLength / 2 + barrelLength / 2 - 0.04);
    weapon.add(barrel);
    if (name !== 'pistol') {
      const stock = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.13, 0.3), grip);
      stock.position.set(0, -0.015, -receiverLength / 2 - 0.13);
      weapon.add(stock);
      const magazine = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.25, 0.15), grip);
      magazine.position.set(0, -0.18, 0.02);
      weapon.add(magazine);
      const optic = new THREE.Mesh(new THREE.BoxGeometry(name === 'precision' ? 0.13 : 0.09, 0.12, name === 'precision' ? 0.35 : 0.2), sight);
      optic.position.set(0, 0.13, 0.03);
      weapon.add(optic);
    } else {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.28, 0.12), grip);
      handle.position.set(0, -0.2, -0.02);
      handle.rotation.x = -0.16;
      weapon.add(handle);
      const sightDot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.09), sight);
      sightDot.position.set(0, 0.12, 0.02);
      weapon.add(sightDot);
    }
    weapon.scale.setScalar(scale);
    weapon.traverse(mesh => {
      if (mesh.isMesh) mesh.castShadow = true;
    });
    return weapon;
  }

  setPlayerWeaponModel() {
    if (!this.playerMesh?.userData.rig) return;
    const weapon = this.playerWeapons[this.selectedWeapon];
    if (!weapon) return;
    const rig = this.playerMesh.userData.rig;
    if (rig.weaponModel) {
      rig.weaponModel.traverse(object => {
        if (!object.isMesh) return;
        object.geometry.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach(material => material.dispose());
      });
      rig.weapon.remove(rig.weaponModel);
    }
    const model = this.createWeaponModel(this.selectedWeapon);
    rig.weapon.add(model);
    rig.weaponModel = model;
  }

  createPlayer() {
    this.player = new THREE.Object3D();
    this.player.position.set(0, 0, 0);
    this.playerMesh = this.createHumanoid();
    this.player.add(this.playerMesh);
    this.scene.add(this.player);
    this.setPlayerWeaponModel();
  }

  createEnemyAt(x, z, index, training = false) {
    const enemy = {
      x, z, health: training ? 100 : 80 + Math.floor(this.levelNumber / 10) * 12,
      maxHealth: training ? 100 : 80 + Math.floor(this.levelNumber / 10) * 12,
      alive: true,
      training,
      boss: !training && (
        this.worldEntry
          ? this.worldMission?.mode === 'boss' && index === 0
          : this.levelNumber % 10 === 0 && index === 0
      ),
      attackCooldown: this.worldEntry ? 1.2 + Math.random() * 1.2 : 0.6 + Math.random() * 1.1,
      speed: 2 + Math.min(1.5, this.levelNumber * 0.025),
      strafeDirection: index % 2 ? 1 : -1,
      group: null
    };
    if (enemy.boss) {
      enemy.health *= 3;
      enemy.maxHealth = enemy.health;
      enemy.speed *= 0.8;
    }
    enemy.group = this.createHumanoid({ enemy: true, boss: enemy.boss, training });
    enemy.group.userData.rig.weaponModel = this.createWeaponModel('carbine');
    enemy.group.userData.rig.weapon.add(enemy.group.userData.rig.weaponModel);
    enemy.group.position.set(x, 0, z);
    enemy.group.userData.battleEnemy = enemy;
    enemy.group.traverse(child => {
      if (child.isMesh) child.userData.battleEnemy = enemy;
    });
    this.scene.add(enemy.group);
    this.enemies.push(enemy);
    return enemy;
  }

  createEnemies() {
    this.enemies = [];
    if (this.mode === 'training') {
      [[-12, 25], [-4, 30], [5, 27], [14, 35], [-19, 45], [20, 48]].forEach((point, index) => {
        this.createEnemyAt(point[0], point[1], index, true);
      });
      return;
    }
    const count = this.worldEntry
      ? (this.worldMission?.mode === 'boss' ? 3 : 4)
      : Math.min(12, 6 + Math.floor(this.levelNumber / 10));
    for (let index = 0; index < count; index++) {
      const angle = (index / count) * Math.PI * 2 + Math.random() * 0.28;
      const radius = 32 + Math.random() * 25;
      this.createEnemyAt(Math.cos(angle) * radius, Math.sin(angle) * radius, index);
    }
  }

  createPickups() {
    this.pickups = [];
    if (this.mode === 'training') return;
    const definitions = [
      ['medkit', 20, -8], ['armor', -18, 15], ['ammo', 28, 20],
      ['scatter', -38, -20], ['ammo', 40, -8], ['medkit', -48, 34],
      ['precision', 12, 56], ['armor', 54, 37], ['ammo', -64, -12]
    ];
    definitions.forEach(([type, x, z], index) => {
      const colors = { medkit: 0x6be6a2, armor: 0x59caff, ammo: 0xffd36a, scatter: 0xff9b63, precision: 0xc18aff };
      const mesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(type === 'medkit' ? 0.7 : 0.55, 0),
        new THREE.MeshStandardMaterial({ color: colors[type], emissive: colors[type], emissiveIntensity: 0.42, roughness: 0.35 })
      );
      mesh.position.set(x, 0.8 + (index % 2) * 0.15, z);
      this.scene.add(mesh);
      this.pickups.push({ type, mesh, label: type === 'medkit' ? 'MED KIT' : type === 'armor' ? 'SHIELD CELL' : type === 'ammo' ? 'AMMO CACHE' : type === 'scatter' ? 'SHOTGUN' : 'SNIPER RIFLE', active: true });
    });
  }

  createTerminals() {
    this.terminals = [];
    if (this.mode === 'training') return;
    const fixedPoints = [[12, -4], [-12, -12], [4, 24], [28, 18], [-30, 8], [8, 40]];
    const worldPhaseCount = this.worldMission?.mode === 'boss' ? Math.max(1, this.worldMission.phases?.length || 1) : 1;
    const points = this.worldEntry
      ? Array.from({ length: worldPhaseCount }, (_, index) => fixedPoints[index] || [
        Math.cos(index / worldPhaseCount * Math.PI * 2) * 44,
        Math.sin(index / worldPhaseCount * Math.PI * 2) * 44
      ])
      : fixedPoints.slice(0, 3);
    points.forEach(([x, z], index) => {
      const group = new THREE.Group();
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.8, 1, 1.15, 8),
        new THREE.MeshStandardMaterial({ color: 0x14263a, metalness: 0.75, roughness: 0.35 })
      );
      base.position.y = 0.58;
      const consoleDeck = new THREE.Mesh(
        new THREE.BoxGeometry(1.18, 0.18, 0.58),
        new THREE.MeshStandardMaterial({ color: 0x27333d, metalness: 0.72, roughness: 0.4 })
      );
      consoleDeck.position.set(0, 1.05, 0.28);
      const keyboard = new THREE.Mesh(
        new THREE.BoxGeometry(0.66, 0.045, 0.26),
        new THREE.MeshStandardMaterial({ color: 0x111a21, emissive: this.palette.accent, emissiveIntensity: 0.18 })
      );
      keyboard.position.set(0, 1.17, 0.31);
      const screen = new THREE.Mesh(
        new THREE.BoxGeometry(1.08, 0.82, 0.13),
        new THREE.MeshStandardMaterial({ color: 0x102b36, emissive: this.palette.accent, emissiveIntensity: 0.75 })
      );
      screen.position.set(0, 1.78, 0.48);
      const display = new THREE.Mesh(
        new THREE.PlaneGeometry(0.84, 0.58),
        new THREE.MeshBasicMaterial({ color: this.palette.accent, transparent: true, opacity: 0.48 })
      );
      display.position.set(0, 1.78, 0.555);
      const antenna = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.05, 0.62, 8),
        new THREE.MeshStandardMaterial({ color: 0x60717b, metalness: 0.82 })
      );
      antenna.position.set(0.48, 2.5, -0.1);
      group.add(base, consoleDeck, keyboard, screen, display, antenna);
      group.position.set(x, 0, z);
      this.scene.add(group);
      this.terminals.push({ group, index, active: true, x, z });
    });
  }

  addZoneRing() {
    this.zoneMesh = new THREE.Mesh(
      new THREE.TorusGeometry(this.zoneRadius, 0.22, 5, 120),
      new THREE.MeshBasicMaterial({ color: 0x52d8ff, transparent: true, opacity: 0.82 })
    );
    this.zoneMesh.rotation.x = Math.PI / 2;
    this.zoneMesh.position.y = 0.12;
    this.scene.add(this.zoneMesh);
  }

  resize() {
    if (!this.renderer || !this.camera || !this.viewport) return;
    const width = this.viewport.clientWidth;
    const height = this.viewport.clientHeight;
    if (!width || !height) return;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  onViewActivated() {
    this.resize();
    if (this.matchState === 'paused' && !this.challengeOpen) this.showOverlay('SIMULATION PAUSED', 'Match paused', 'Resume when you are ready.');
  }

  onViewHidden() {
    if (this.matchState === 'running') {
      if (this.challengeOpen) this.closeChallenge(false);
      this.pause();
    }
  }

  animate(time) {
    this.animationFrame = requestAnimationFrame(nextTime => this.animate(nextTime));
    const delta = Math.max(0, Math.min((time - this.lastFrameTime) / 1000, 0.05));
    this.lastFrameTime = time;
    const activeGameView = window.App?.currentView === 'battle-zone' ||
      (this.worldEntry && window.App?.currentView === 'arena');
    if (activeGameView && this.matchState === 'running' && !this.challengeOpen) {
      this.update(delta);
    }
    if (activeGameView && this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  update(delta) {
    this.elapsed = Math.max(0, this.elapsed + delta);
    this.shotCooldown = Math.max(0, this.shotCooldown - delta);
    this.damageCooldown = Math.max(0, this.damageCooldown - delta);
    this.jumpRemaining = Math.max(0, this.jumpRemaining - delta);
    if (this.reloadRemaining > 0) {
      this.reloadRemaining -= delta;
      if (this.reloadRemaining <= 0) this.finishReload();
    }

    this.movePlayer(delta);
    this.updateEnemies(delta);
    this.updatePickupsAndTerminals(delta);
    this.updateTransientEffects(delta);
    if (this.mode === 'solo') this.updateZone(delta);
    this.updateHUD();
    this.drawMinimap();

    if (this.mode === 'training' && this.enemies.every(enemy => !enemy.alive)) {
      this.finishMatch(true, 'RANGE CLEAR', 'Training targets cleared. Redeploy to run another drill.');
    } else if (this.mode === 'solo' && this.hasMissionObjectives()) {
      this.finishMatch(true, 'VICTORY', 'You are the last operative in the zone.');
    } else if (this.playerHealth <= 0) {
      this.finishMatch(false, 'DEPLOYMENT FAILED', 'Your operative was eliminated. Review the drop and try another route.');
    }
  }

  movePlayer(delta) {
    const speed = this.crouching ? 2.8 : this.keys.has('shift') ? 9.2 : 6.3;
    const forward = new THREE.Vector3(Math.sin(this.playerYaw), 0, Math.cos(this.playerYaw));
    const right = new THREE.Vector3(Math.cos(this.playerYaw), 0, -Math.sin(this.playerYaw));
    const movement = new THREE.Vector3();
    if (this.keys.has('w') || this.keys.has('arrowup')) movement.add(forward);
    if (this.keys.has('s') || this.keys.has('arrowdown')) movement.sub(forward);
    if (this.keys.has('d') || this.keys.has('arrowright')) movement.add(right);
    if (this.keys.has('a') || this.keys.has('arrowleft')) movement.sub(right);
    let moved = false;
    if (movement.lengthSq() > 0) {
      movement.normalize().multiplyScalar(speed * delta);
      const nextX = Math.max(-84, Math.min(84, this.player.position.x + movement.x));
      const nextZ = Math.max(-84, Math.min(84, this.player.position.z + movement.z));
      if (!this.isBlocked(nextX, this.player.position.z)) {
        this.player.position.x = nextX;
        moved = true;
      }
      if (!this.isBlocked(this.player.position.x, nextZ)) {
        this.player.position.z = nextZ;
        moved = true;
      }
    }
    if (this.playerMesh) {
      const jump = this.jumpRemaining > 0 ? Math.sin((this.jumpRemaining / 0.55) * Math.PI) * 1.35 : 0;
      this.playerMesh.position.y = jump - (this.crouching ? 0.34 : 0);
      this.playerMesh.rotation.y = this.playerYaw;
      this.animateHumanoid(this.playerMesh, delta, moved ? speed : 0);
    }

    const forwardX = Math.sin(this.playerYaw);
    const forwardZ = Math.cos(this.playerYaw);
    const cameraDistance = this.aiming ? 4.3 : 6.2;
    const cameraHeight = this.crouching ? 2.55 : 3.25;
    const shoulderOffset = this.aiming ? 0.95 : 0.72;
    const playerHeight = this.playerMesh?.position.y || 0;
    this.cameraOrigin.set(this.player.position.x, 1.55 + playerHeight, this.player.position.z);
    this.desiredCameraPosition.set(
      this.player.position.x - forwardX * cameraDistance + forwardZ * shoulderOffset,
      cameraHeight + playerHeight,
      this.player.position.z - forwardZ * cameraDistance - forwardX * shoulderOffset
    );
    this.cameraRay.copy(this.desiredCameraPosition).sub(this.cameraOrigin);
    const cameraRayLength = this.cameraRay.length();
    this.cameraRay.normalize();
    this.raycaster = this.raycaster || new THREE.Raycaster();
    this.raycaster.set(this.cameraOrigin, this.cameraRay);
    const cameraHit = this.raycaster.intersectObjects(this.coverMeshes, false)[0];
    if (cameraHit && cameraHit.distance < cameraRayLength) {
      this.desiredCameraPosition.copy(this.cameraOrigin).addScaledVector(this.cameraRay, Math.max(0.8, cameraHit.distance - 0.32));
    }
    this.camera.position.lerp(this.desiredCameraPosition, 1 - Math.exp(-delta * 12));
    this.desiredCameraLookTarget.set(
      this.player.position.x + forwardX * 5 + forwardZ * shoulderOffset * 0.45,
      1.25 + (this.playerPitch + this.recoil) * 3,
      this.player.position.z + forwardZ * 5 - forwardX * shoulderOffset * 0.45
    );
    this.cameraLookTarget.lerp(this.desiredCameraLookTarget, 1 - Math.exp(-delta * 14));
    this.camera.lookAt(this.cameraLookTarget);
    const targetFov = this.aiming ? 54 : 68;
    if (this.camera.fov !== targetFov) {
      this.camera.fov = targetFov;
      this.camera.updateProjectionMatrix();
    }
  }

  animateHumanoid(model, delta, speed) {
    const rig = model?.userData.rig;
    if (!rig) return;
    rig.gait += delta * (speed > 0 ? 11 : 3);
    const stride = speed > 0 ? Math.min(0.62, speed * 0.06) : 0;
    rig.leftLeg.rotation.x = Math.sin(rig.gait) * stride + (this.crouching && !model.userData.battleEnemy ? 0.52 : 0);
    rig.rightLeg.rotation.x = Math.sin(rig.gait + Math.PI) * stride + (this.crouching && !model.userData.battleEnemy ? 0.52 : 0);
    if (model.userData.battleEnemy) {
      rig.leftArm.rotation.x = -0.82 + Math.sin(rig.gait) * stride * 0.25;
      rig.rightArm.rotation.x = -0.72 + Math.sin(rig.gait + Math.PI) * stride * 0.25;
    } else {
      rig.leftArm.rotation.x = -0.95;
      rig.rightArm.rotation.x = -0.75 + this.recoil * 5;
    }
    if (rig.weaponModel) rig.weaponModel.rotation.x = -this.recoil * 8;
  }

  updateTransientEffects(delta) {
    this.recoil = Math.max(0, this.recoil - delta * 1.9);
    if (this.dustParticles) {
      const positions = this.dustParticles.geometry.attributes.position;
      for (let index = 0; index < positions.count; index++) {
        const y = positions.getY(index) + delta * 0.12;
        positions.setY(index, y > 8 ? 0.8 : y);
      }
      positions.needsUpdate = true;
    }
    [this.playerMesh, ...this.enemies.map(enemy => enemy.group)].forEach(model => {
      const rig = model?.userData.rig;
      if (!rig?.muzzle || !rig.flashRemaining) return;
      rig.flashRemaining -= delta;
      rig.muzzle.visible = rig.flashRemaining > 0;
    });
  }

  isBlocked(x, z) {
    return this.colliders.some(box => Math.abs(x - box.x) < box.halfWidth && Math.abs(z - box.z) < box.halfDepth);
  }

  updateEnemies(delta) {
    this.enemies.forEach(enemy => {
      if (!enemy.alive) return;
      enemy.attackCooldown -= delta;
      if (enemy.training) {
        enemy.group.rotation.y = Math.atan2(this.player.position.x - enemy.x, this.player.position.z - enemy.z);
        this.animateHumanoid(enemy.group, delta, 0);
        return;
      }
      const dx = this.player.position.x - enemy.x;
      const dz = this.player.position.z - enemy.z;
      const distance = Math.hypot(dx, dz);
      enemy.group.rotation.y = Math.atan2(dx, dz);
      if (distance > 10) {
        let stepX = (dx / Math.max(distance, 0.001)) * enemy.speed * delta;
        let stepZ = (dz / Math.max(distance, 0.001)) * enemy.speed * delta;
        if (distance < 22) {
          stepX += (-dz / distance) * enemy.strafeDirection * enemy.speed * delta * 0.42;
          stepZ += (dx / distance) * enemy.strafeDirection * enemy.speed * delta * 0.42;
        }
        if (this.isBlocked(enemy.x + stepX, enemy.z + stepZ)) {
          const sidestep = stepX;
          stepX = -stepZ;
          stepZ = sidestep;
        }
        const nextX = Math.max(-83, Math.min(83, enemy.x + stepX));
        const nextZ = Math.max(-83, Math.min(83, enemy.z + stepZ));
        if (!this.isBlocked(nextX, enemy.z)) enemy.x = nextX;
        if (!this.isBlocked(enemy.x, nextZ)) enemy.z = nextZ;
        enemy.group.position.set(enemy.x, 0, enemy.z);
      } else if (distance < 38 && enemy.attackCooldown <= 0 && this.damageCooldown <= 0 && this.hasLineOfSight(enemy)) {
        enemy.attackCooldown = this.worldEntry
          ? enemy.boss ? 1.4 : 1.8 + Math.random() * 0.9
          : enemy.boss ? 0.95 : 1.35 + Math.random() * 0.75;
        const start = enemy.group.localToWorld(new THREE.Vector3(0.38, 1.23, 0.95));
        const end = new THREE.Vector3(this.player.position.x, 1.2, this.player.position.z);
        this.addTracer(start, end);
        const rig = enemy.group.userData.rig;
        if (rig?.muzzle) {
          rig.muzzle.visible = true;
          rig.flashRemaining = 0.05;
        }
        this.damagePlayer(this.worldEntry
          ? enemy.boss ? 8 : 4
          : enemy.boss ? 14 : 7 + Math.floor(this.levelNumber / 15));
        this.damageCooldown = 0.22;
      }
      this.animateHumanoid(enemy.group, delta, distance > 10 ? enemy.speed : 0);
    });
  }

  hasLineOfSight(enemy) {
    const origin = new THREE.Vector3(enemy.x, 1.3, enemy.z);
    const target = new THREE.Vector3(this.player.position.x, 1.1, this.player.position.z);
    const direction = target.clone().sub(origin);
    const distance = direction.length();
    direction.normalize();
    this.raycaster = this.raycaster || new THREE.Raycaster();
    this.raycaster.set(origin, direction);
    const hit = this.raycaster.intersectObjects(this.coverMeshes, false)[0];
    return !hit || hit.distance >= distance;
  }

  damagePlayer(amount) {
    const absorbed = Math.min(this.playerShield, amount);
    this.playerShield -= absorbed;
    this.playerHealth = Math.max(0, Math.min(this.playerMaxHealth, this.playerHealth - (amount - absorbed)));
  }

  updateZone(delta) {
    const shrinkDuration = 180;
    const progress = Math.min(1, this.elapsed / shrinkDuration);
    const radius = this.initialZoneRadius - (this.initialZoneRadius - 19) * progress;
    if (Math.abs(radius - this.zoneRadius) > 0.25) {
      this.zoneRadius = radius;
      this.zoneMesh.geometry.dispose();
      this.zoneMesh.geometry = new THREE.TorusGeometry(this.zoneRadius, 0.22, 5, 120);
    }
    const outside = Math.hypot(this.player.position.x, this.player.position.z) > this.zoneRadius;
    const status = document.getElementById('battle-zone-status');
    if (status) {
      status.textContent = outside ? 'OUTSIDE SAFE ZONE' : `SAFE ZONE ${Math.ceil(this.zoneRadius)}m`;
      status.classList.toggle('warning', outside);
    }
    if (outside) {
      this.zoneDamageTimer += delta;
      if (this.zoneDamageTimer >= 1) {
        this.zoneDamageTimer -= 1;
        this.damagePlayer(8);
      }
    } else {
      this.zoneDamageTimer = 0;
    }
  }

  updatePickupsAndTerminals(delta) {
    this.pickups.forEach(pickup => {
      if (!pickup.active) return;
      pickup.mesh.rotation.y += delta * 0.8;
      pickup.mesh.position.y = 0.82 + Math.sin(this.elapsed * 2 + pickup.mesh.position.x) * 0.12;
    });
    this.terminals.forEach(terminal => {
      if (terminal.active) terminal.group.rotation.y += delta * 0.14;
    });
    const candidates = [
      ...this.pickups.filter(item => item.active).map(item => ({ kind: 'pickup', item, x: item.mesh.position.x, z: item.mesh.position.z, label: item.label })),
      ...this.terminals.filter(item => item.active).map(item => ({ kind: 'terminal', item, x: item.x, z: item.z, label: `CODE TERMINAL ${item.index + 1}` }))
    ];
    let closest = null;
    let shortest = 3.5;
    candidates.forEach(candidate => {
      const distance = Math.hypot(this.player.position.x - candidate.x, this.player.position.z - candidate.z);
      if (distance < shortest) {
        shortest = distance;
        closest = candidate;
      }
    });
    this.lastInteraction = closest;
    const prompt = document.getElementById('battle-interaction-prompt');
    if (prompt) {
      prompt.hidden = !closest;
      if (closest) prompt.textContent = `E · ${closest.kind === 'terminal' ? 'OPEN' : 'PICK UP'} ${closest.label}`;
    }
  }

  interact() {
    if (this.matchState !== 'running' || this.challengeOpen || !this.lastInteraction) return;
    if (this.lastInteraction.kind === 'terminal') {
      this.openChallenge(this.lastInteraction.item);
    } else {
      this.collectPickup(this.lastInteraction.item);
    }
  }

  collectPickup(pickup) {
    if (!pickup.active) return;
    pickup.active = false;
    pickup.mesh.visible = false;
    if (pickup.type === 'medkit') this.playerHealth = Math.min(this.playerMaxHealth, this.playerHealth + 40);
    if (pickup.type === 'armor') this.playerShield = Math.min(50, this.playerShield + 30);
    if (pickup.type === 'ammo') {
      this.playerWeapons.carbine.reserve += 60;
      this.playerWeapons.smg.reserve += 72;
      this.playerWeapons.pistol.reserve += 18;
      if (this.playerWeapons.scatter.unlocked) this.playerWeapons.scatter.reserve += 12;
      if (this.playerWeapons.precision.unlocked) this.playerWeapons.precision.reserve += 5;
    }
    if (pickup.type === 'scatter' || pickup.type === 'precision') {
      const weapon = this.playerWeapons[pickup.type];
      weapon.unlocked = true;
      weapon.ammo = weapon.magSize;
      weapon.reserve += pickup.type === 'scatter' ? 24 : 10;
      this.selectedWeapon = pickup.type;
    }
    if (window.Sound) window.Sound.playSuccess();
    this.updateHUD();
  }

  getWorldCodingQuestion(levelNumber) {
    if (!this.worldEntry || !['javascript', 'html'].includes(this.worldId)) return null;
    const questions = (window.CODING_QUESTION_BANK || []).filter(question =>
      question.language === this.worldId && !question.premium
    );
    return questions[levelNumber - 1] || null;
  }

  openChallenge(terminal) {
    const challengeLevel = this.getTerminalChallenge(this.levelNumber, terminal.index);
    if (!challengeLevel) {
      const message = 'This mission has no complete code-logic challenge configured for its terminal.';
      if (window.VisualFx) window.VisualFx.toast(message, '⚠️', 'warning');
      else console.warn(message);
      return;
    }
    this.challengeOpen = true;
    this.selectedTerminal = terminal;
    if (document.pointerLockElement === this.canvas) document.exitPointerLock();
    const panel = document.getElementById('battle-challenge');
    const challengeNumber = challengeLevel.levelNumber || this.worldMission?.levelNumber || this.levelNumber;
    const codingQuestion = terminal.index === 0 ? this.getWorldCodingQuestion(challengeNumber) : null;
    this.currentCodingQuestion = codingQuestion;
    document.getElementById('battle-challenge-title').textContent = codingQuestion
      ? `${window.WORLDS_CONFIG.find(item => item.id === this.worldId).name} · ${codingQuestion.title}`
      : `${window.WORLDS_CONFIG.find(item => item.id === this.worldId).name} · Mission ${String(challengeNumber).padStart(2, '0')}`;
    const codeBox = document.getElementById('battle-challenge-code');
    codeBox.hidden = Boolean(codingQuestion) || !challengeLevel.code;
    codeBox.textContent = challengeLevel.code || '';
    document.getElementById('battle-challenge-prompt').textContent = codingQuestion
      ? 'MISSION CODE TASK · Solve the unique coding problem to activate this terminal.'
      : challengeLevel.question;
    const providerNote = document.getElementById('battle-mission-provider-note');
    providerNote.hidden = !this.worldEntry || Boolean(codingQuestion);
    providerNote.textContent = this.worldEntry && !codingQuestion
      ? 'No unique runnable challenge with a configured local execution provider is available for this language and level. This terminal uses the original curriculum check instead.'
      : '';
    const codingPanel = document.getElementById('battle-coding-problem');
    const optionsContainer = document.getElementById('battle-challenge-options');
    optionsContainer.replaceChildren();
    optionsContainer.hidden = Boolean(codingQuestion);
    codingPanel.hidden = !codingQuestion;
    if (codingQuestion) {
      document.getElementById('battle-coding-statement').textContent = codingQuestion.statement;
      document.getElementById('battle-coding-examples').textContent = codingQuestion.examples.map((example, index) =>
        `Example ${index + 1}\nInput: ${example.input}\nOutput: ${example.output}\n${example.explanation}`
      ).join('\n\n');
      document.getElementById('battle-coding-editor').value = codingQuestion.starterCode;
      document.getElementById('battle-coding-results').textContent = 'Run the public checks when ready.';
      document.getElementById('battle-coding-provider').hidden = true;
    } else {
      (challengeLevel.options || challengeLevel.opts || []).forEach((option, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = `${index + 1}. ${option}`;
        button.addEventListener('click', () => this.answerChallenge(index, challengeLevel, terminal));
        optionsContainer.appendChild(button);
      });
    }
    const feedback = document.getElementById('battle-challenge-feedback');
    feedback.textContent = '';
    feedback.className = 'battle-challenge-feedback';
    panel.hidden = false;
  }

  async runWorldCodingChallenge(submit) {
    const question = this.currentCodingQuestion;
    const terminal = this.selectedTerminal;
    if (!question || !terminal || !this.challengeOpen || !['javascript', 'html'].includes(question.language)) return;
    const editor = document.getElementById('battle-coding-editor');
    const runButton = document.getElementById('battle-coding-run');
    const submitButton = document.getElementById('battle-coding-submit');
    const resultPanel = document.getElementById('battle-coding-results');
    runButton.disabled = true;
    submitButton.disabled = true;
    resultPanel.textContent = 'Running public checks…';
    try {
      const outcome = question.language === 'javascript'
        ? await window.JsSandbox.runTests(editor.value, question.testCases, question.entryFunction, 2500)
        : window.CodingArena.runHtmlChecks(editor.value, question);
      this.renderWorldCodeResults(outcome);
      window.CodingArena.recordAttempt(question, outcome.allPassed);
      if (outcome.allPassed && submit) {
        if (!window.CodingArena.progress.solved.includes(question.id)) {
          window.CodingArena.progress.solved.push(question.id);
          window.CodingArena.saveProgress();
          window.CodingArena.filteredCache.clear();
          window.CodingArena.renderDashboard();
          window.CodingArena.renderLanguageCards();
          window.CodingArena.renderQuestionList();
        }
        this.completeTerminal(terminal, question.explanation);
      } else if (outcome.allPassed) {
        document.getElementById('battle-challenge-feedback').textContent = 'Public checks passed. Submit to complete the terminal.';
        document.getElementById('battle-challenge-feedback').className = 'battle-challenge-feedback success';
      } else {
        document.getElementById('battle-challenge-feedback').textContent = 'Some checks failed. Revise your solution and run the tests again.';
        document.getElementById('battle-challenge-feedback').className = 'battle-challenge-feedback error';
      }
    } catch (error) {
      console.error('World mission code execution failed.', error);
      resultPanel.textContent = `Execution failed: ${error.message || 'unknown error'}`;
      document.getElementById('battle-challenge-feedback').textContent = 'Execution failed. Fix the reported error before submitting.';
      document.getElementById('battle-challenge-feedback').className = 'battle-challenge-feedback error';
    } finally {
      runButton.disabled = false;
      submitButton.disabled = false;
    }
  }

  renderWorldCodeResults(outcome) {
    const container = document.getElementById('battle-coding-results');
    container.replaceChildren();
    const passedCount = (outcome.results || []).filter(result => result.passed).length;
    const summary = document.createElement('strong');
    summary.className = outcome.allPassed ? 'passed' : 'failed';
    summary.textContent = outcome.compilationError
      ? `Execution error: ${outcome.compilationError}`
      : `${passedCount} / ${(outcome.results || []).length} public checks passed`;
    container.appendChild(summary);
    (outcome.results || []).forEach(result => {
      const row = document.createElement('span');
      row.className = result.passed ? 'passed' : 'failed';
      row.textContent = `${result.passed ? '✓' : '✕'} ${result.description}: ${result.error || (result.passed ? 'Passed' : `Expected ${JSON.stringify(result.expected)}; received ${JSON.stringify(result.actual)}`)}`;
      container.appendChild(row);
    });
  }

  answerChallenge(selected, challenge, terminal) {
    const correct = Number(challenge.correctAnswer !== undefined ? challenge.correctAnswer : challenge.a);
    const feedback = document.getElementById('battle-challenge-feedback');
    if (selected !== correct) {
      feedback.textContent = `Not quite. ${challenge.hint || 'Recheck the code logic and try again.'}`;
      feedback.className = 'battle-challenge-feedback error';
      this.damagePlayer(6);
      this.updateHUD();
      if (this.playerHealth <= 0) this.finishMatch(false, 'DEPLOYMENT FAILED', 'The terminal defense drained your remaining vitality.');
      return;
    }

    this.completeTerminal(terminal, challenge.explanation);
  }

  completeTerminal(terminal, explanation = '') {
    terminal.active = false;
    terminal.group.traverse(object => {
      if (object.isMesh && object.material?.emissive) object.material.emissive.setHex(0x47d98a);
    });
    this.challengeCount++;
    this.playerShield = Math.min(50, this.playerShield + 25);
    const feedback = document.getElementById('battle-challenge-feedback');
    feedback.textContent = `Logic verified. Shield charge +25. ${explanation}`;
    feedback.className = 'battle-challenge-feedback success';
    document.getElementById('battle-objective-progress').textContent =
      `${this.playerKills}/${this.enemies.length} rival bots · ${this.challengeCount}/${this.terminals.length} terminals cleared`;
    window.setTimeout(() => {
      if (!this.challengeOpen) return;
      this.closeChallenge(true);
    }, 1100);
  }

  closeChallenge(relock) {
    this.challengeOpen = false;
    this.selectedTerminal = null;
    this.currentCodingQuestion = null;
    document.getElementById('battle-challenge').hidden = true;
    if (relock && this.matchState === 'running' && window.matchMedia('(pointer: fine)').matches) {
      this.requestAimLock();
    }
  }

  screenToNdc(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * 2 - 1,
      y: -((clientY - rect.top) / rect.height) * 2 + 1
    };
  }

  requestAimLock(fallbackAim) {
    if (this.pointerLockUnavailable || typeof this.canvas.requestPointerLock !== 'function') {
      this.pointerLockUnavailable = true;
      return false;
    }
    try {
      const result = this.canvas.requestPointerLock();
      if (result && typeof result.catch === 'function') {
        result.catch(error => {
          this.handlePointerLockFailure(error);
          if (fallbackAim && this.matchState === 'running' && !this.challengeOpen) this.shoot(fallbackAim.x, fallbackAim.y);
        });
      }
      return true;
    } catch (error) {
      this.handlePointerLockFailure(error);
      return false;
    }
  }

  handlePointerLockFailure(error) {
    this.pointerLockUnavailable = true;
    if (this.pointerLockWarningShown) return;
    this.pointerLockWarningShown = true;
    console.warn('Pointer lock is unavailable; falling back to click-to-aim.', error);
    if (window.VisualFx) window.VisualFx.toast('Mouse capture is unavailable. Click a target to aim and fire.', '🎯', 'warning');
  }

  onKeyDown(event) {
    if (this.matchState !== 'running') return;
    const key = event.key.toLowerCase();
    if (event.target instanceof HTMLElement && ['INPUT', 'SELECT', 'TEXTAREA'].includes(event.target.tagName)) return;
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'shift', 'c'].includes(key)) event.preventDefault();
    if (key === 'escape') {
      if (this.challengeOpen) this.closeChallenge(false);
      else this.pause();
      return;
    }
    if (key === 'e') this.interact();
    else if (key === 'r') this.beginReload();
    else if (key === ' ') this.jump();
    else if (key === '1') this.switchWeapon('carbine');
    else if (key === '2') this.switchWeapon('smg');
    else if (key === '3') this.switchWeapon('scatter');
    else if (key === '4') this.switchWeapon('precision');
    else if (key === '5') this.switchWeapon('pistol');
    else if (key === 'c' && !event.repeat) this.crouching = !this.crouching;
    else this.keys.add(key);
  }

  jump() {
    if (this.matchState === 'running' && this.jumpRemaining <= 0) this.jumpRemaining = 0.55;
  }

  switchWeapon(name) {
    const weapon = this.playerWeapons[name];
    if (weapon?.unlocked) {
      this.selectedWeapon = name;
      this.setPlayerWeaponModel();
    }
    this.updateHUD();
  }

  cycleWeapon() {
    const available = Object.keys(this.playerWeapons).filter(name => this.playerWeapons[name].unlocked);
    if (!available.length) return;
    const currentIndex = available.indexOf(this.selectedWeapon);
    this.switchWeapon(available[(currentIndex + 1) % available.length]);
  }

  beginReload() {
    const weapon = this.playerWeapons[this.selectedWeapon];
    if (!weapon || this.reloadRemaining > 0 || weapon.ammo >= weapon.magSize || weapon.reserve <= 0) return;
    this.reloadRemaining = this.selectedWeapon === 'precision' ? 1.8
      : this.selectedWeapon === 'scatter' ? 1.55
        : this.selectedWeapon === 'pistol' ? 0.9 : 1.25;
    this.updateHUD();
  }

  finishReload() {
    const weapon = this.playerWeapons[this.selectedWeapon];
    if (!weapon) return;
    const amount = Math.min(weapon.magSize - weapon.ammo, weapon.reserve);
    weapon.ammo += amount;
    weapon.reserve -= amount;
    this.reloadRemaining = 0;
    this.updateHUD();
  }

  shoot(aimX = 0, aimY = 0) {
    if (this.matchState !== 'running' || this.challengeOpen || this.shotCooldown > 0 || this.reloadRemaining > 0) return;
    const weapon = this.playerWeapons[this.selectedWeapon];
    if (!weapon || weapon.ammo <= 0) {
      this.beginReload();
      return;
    }
    weapon.ammo--;
    this.shotCooldown = weapon.interval;
    this.recoil = Math.min(0.11, this.recoil + (this.selectedWeapon === 'precision' ? 0.1 : 0.045));
    const rig = this.playerMesh?.userData.rig;
    if (rig?.muzzle) {
      rig.muzzle.visible = true;
      rig.flashRemaining = 0.045;
    }
    this.raycaster = this.raycaster || new THREE.Raycaster();
    const targets = [...this.coverMeshes, ...this.enemies.filter(enemy => enemy.alive).map(enemy => enemy.group)];
    for (let pellet = 0; pellet < weapon.pellets; pellet++) {
      const spread = new THREE.Vector2(
        (Math.random() - 0.5) * weapon.spread,
        (Math.random() - 0.5) * weapon.spread
      );
      this.raycaster.setFromCamera(new THREE.Vector2(aimX + spread.x, aimY + spread.y), this.camera);
      this.raycaster.far = weapon.range;
      const start = this.raycaster.ray.origin.clone();
      const end = start.clone().add(this.raycaster.ray.direction.clone().multiplyScalar(weapon.range));
      const hit = this.raycaster.intersectObjects(targets, true)[0];
      if (hit) end.copy(hit.point);
      this.addTracer(start, end);
      if (!hit) continue;
      this.addImpact(hit.point, hit.object.userData.battleEnemy ? 0xffc58a : 0xb9d1d9);
      const enemy = hit.object.userData.battleEnemy;
      if (enemy?.alive) this.damageEnemy(enemy, weapon.damage);
    }
    this.updateHUD();
  }

  addTracer(start, end) {
    const geometry = new THREE.BufferGeometry().setFromPoints([start, end]);
    const material = new THREE.LineBasicMaterial({ color: this.palette.accent, transparent: true, opacity: 0.78 });
    const tracer = new THREE.Line(geometry, material);
    this.scene.add(tracer);
    window.setTimeout(() => {
      this.scene?.remove(tracer);
      geometry.dispose();
      material.dispose();
    }, 75);
  }

  addImpact(point, color) {
    const burstPoints = [];
    for (let index = 0; index < 7; index++) {
      burstPoints.push(point.clone().add(new THREE.Vector3(
        (Math.random() - 0.5) * 0.7,
        Math.random() * 0.65,
        (Math.random() - 0.5) * 0.7
      )));
    }
    const geometry = new THREE.BufferGeometry().setFromPoints(burstPoints);
    const material = new THREE.PointsMaterial({ color, size: 0.16, transparent: true, opacity: 0.94, depthWrite: false });
    const impact = new THREE.Points(geometry, material);
    const scene = this.scene;
    scene.add(impact);
    window.setTimeout(() => {
      scene.remove(impact);
      geometry.dispose();
      material.dispose();
    }, 240);
  }

  damageEnemy(enemy, damage) {
    enemy.health -= damage;
    if (enemy.health > 0) return;
    enemy.alive = false;
    enemy.group.visible = false;
    this.playerKills++;
    this.progress.kills++;
    if (this.mode === 'solo' && this.hasMissionObjectives()) {
      this.finishMatch(true, 'VICTORY', 'You are the last operative in the zone.');
    }
  }

  pause() {
    if (this.matchState !== 'running' || this.challengeOpen) return;
    this.matchState = 'paused';
    this.keys.clear();
    if (document.pointerLockElement === this.canvas) document.exitPointerLock();
    this.showOverlay('SIMULATION PAUSED', 'Match paused', 'Resume when you are ready.');
  }

  resume() {
    if (this.matchState !== 'paused') return;
    this.matchState = 'running';
    document.getElementById('battle-overlay').hidden = true;
  }

  showOverlay(eyebrow, title, copy) {
    document.getElementById('battle-overlay-eyebrow').textContent = eyebrow;
    document.getElementById('battle-overlay-title').textContent = title;
    document.getElementById('battle-overlay-copy').textContent = copy;
    document.getElementById('battle-overlay').hidden = false;
    document.getElementById('battle-resume').hidden = this.matchState === 'finished';
    document.getElementById('battle-restart').textContent = this.matchState === 'finished' ? 'REDEPLOY' : 'RESTART DROP';
  }

  finishMatch(won, title, copy) {
    if (this.matchState === 'finished') return;
    this.matchState = 'finished';
    this.keys.clear();
    if (document.pointerLockElement === this.canvas) document.exitPointerLock();
    const competitive = this.mode === 'solo';
    if (competitive) this.progress.matches++;
    else this.progress.trainingRuns++;
    const result = competitive ? (won ? 'VICTORY' : 'ELIMINATED') : (won ? 'RANGE CLEAR' : 'DRILL ENDED');
    const placement = competitive ? (won ? 1 : this.enemies.filter(enemy => enemy.alive).length + 1) : null;
    this.progress.history.unshift({
      completedAt: new Date().toISOString(),
      worldId: this.worldId,
      mission: this.levelNumber,
      mode: this.mode,
      result,
      placement,
      kills: this.playerKills,
      durationSeconds: Math.floor(this.elapsed)
    });
    this.progress.history = this.progress.history.slice(0, 10);
    const worldProgress = this.progress.worlds[this.worldId] || { completed: [], bestKills: 0, matches: 0, wins: 0, kills: 0 };
    worldProgress.bestKills = Math.max(worldProgress.bestKills || 0, this.playerKills);
    worldProgress.kills = (worldProgress.kills || 0) + (competitive ? this.playerKills : 0);
    if (competitive) worldProgress.matches = (worldProgress.matches || 0) + 1;
    if (competitive && won) {
      this.progress.wins++;
      worldProgress.wins = (worldProgress.wins || 0) + 1;
      this.progress.careerPoints += 100 + this.playerKills * 25 + this.levelNumber * 5;
    }
    if (won && this.mode === 'solo' && !worldProgress.completed.includes(this.levelNumber)) {
      worldProgress.completed.push(this.levelNumber);
      this.progress.worlds[this.worldId] = worldProgress;
      this.updateLevelOptions();
    }
    this.progress.worlds[this.worldId] = worldProgress;
    this.saveProgress();
    this.updateLobbyCopy();

    if (won && this.mode === 'solo' && window.GameState) {
      if (this.worldEntry && this.worldMission) {
        const healthRatio = this.playerHealth / this.playerMaxHealth;
        const stars = healthRatio >= 0.75 ? 3 : (healthRatio >= 0.4 ? 2 : 1);
        const score = this.playerKills * 100 + this.challengeCount * 250 + Math.ceil(this.playerHealth);
        window.GameState.recordLevelCompletion(this.worldId, this.worldMission.id, stars, score);
        if (this.worldMission.mode === 'boss') {
          window.GameState.data.achievements.progress.bossesDefeated++;
          if (this.worldMission.levelNumber === 51) window.GameState.data.worlds[this.worldId].bossDefeated = true;
        }
        if (stars === 3) window.GameState.data.achievements.progress.perfectRuns++;
        window.GameState.save();
      }
      window.GameState.addXp(100 + this.levelNumber * 8);
      window.GameState.addCoins(35 + Math.floor(this.levelNumber * 1.5));
      copy += ` Mission rewards: ${100 + this.levelNumber * 8} XP and ${35 + Math.floor(this.levelNumber * 1.5)} coins.`;
      if (window.Achievements) window.Achievements.checkAll();
    }
    document.getElementById('battle-challenge').hidden = true;
    this.challengeOpen = false;
    this.showOverlay(title, title, copy);
  }

  updateHUD() {
    const alive = this.mode === 'solo' ? this.enemies.filter(enemy => enemy.alive).length + 1 : this.enemies.filter(enemy => enemy.alive).length;
    document.getElementById('battle-alive').textContent = String(alive);
    document.getElementById('battle-kills').textContent = String(this.playerKills);
    document.getElementById('battle-health-value').textContent = String(Math.ceil(this.playerHealth));
    document.getElementById('battle-shield-value').textContent = String(Math.ceil(this.playerShield));
    document.getElementById('battle-health-fill').style.width = `${Math.max(0, this.playerHealth / this.playerMaxHealth * 100)}%`;
    document.getElementById('battle-shield-fill').style.width = `${Math.max(0, this.playerShield * 2)}%`;
    const weapon = this.playerWeapons[this.selectedWeapon];
    document.getElementById('battle-weapon-name').textContent = weapon ? weapon.name : '';
    document.getElementById('battle-ammo').textContent = this.reloadRemaining > 0
      ? 'RELOADING'
      : weapon ? `${weapon.ammo} / ${weapon.reserve}` : '—';
    const totalSeconds = Math.floor(this.elapsed);
    document.getElementById('battle-time').textContent = `${String(Math.floor(totalSeconds / 60)).padStart(2, '0')}:${String(totalSeconds % 60).padStart(2, '0')}`;
    if (this.mode === 'training') {
      document.getElementById('battle-zone-status').textContent = 'TRAINING RANGE';
      document.getElementById('battle-zone-status').classList.remove('warning');
    }
    document.getElementById('battle-objective-progress').textContent = this.mode === 'training'
      ? `Targets remaining: ${alive}`
      : `Eliminate rival bots: ${this.playerKills}/${this.enemies.length} · Terminals: ${this.challengeCount}/${this.terminals.length}`;
  }

  drawMinimap() {
    const map = document.getElementById('battle-minimap');
    if (!map) return;
    const context = map.getContext('2d');
    const size = map.width;
    const center = size / 2;
    const scale = size / 190;
    context.clearRect(0, 0, size, size);
    context.fillStyle = 'rgba(8, 17, 30, 0.94)';
    context.fillRect(0, 0, size, size);
    context.strokeStyle = 'rgba(113, 155, 190, 0.2)';
    context.lineWidth = 1;
    this.colliders.slice(4).forEach(box => {
      context.strokeRect(center + (box.x - box.halfWidth) * scale, center + (box.z - box.halfDepth) * scale, box.halfWidth * 2 * scale, box.halfDepth * 2 * scale);
    });
    if (this.mode === 'solo') {
      context.beginPath();
      context.arc(center, center, this.zoneRadius * scale, 0, Math.PI * 2);
      context.strokeStyle = 'rgba(80, 218, 255, 0.8)';
      context.lineWidth = 2;
      context.stroke();
    }
    this.enemies.forEach(enemy => {
      if (!enemy.alive) return;
      context.fillStyle = enemy.boss ? '#da8aff' : '#ff736f';
      context.beginPath();
      context.arc(center + enemy.x * scale, center + enemy.z * scale, enemy.boss ? 4.5 : 3, 0, Math.PI * 2);
      context.fill();
    });
    this.pickups.forEach(pickup => {
      if (!pickup.active) return;
      context.fillStyle = '#ffd36a';
      context.fillRect(center + pickup.mesh.position.x * scale - 1, center + pickup.mesh.position.z * scale - 1, 3, 3);
    });
    context.fillStyle = '#eaffff';
    context.beginPath();
    context.arc(center + this.player.position.x * scale, center + this.player.position.z * scale, 4, 0, Math.PI * 2);
    context.fill();
  }

  returnToLobby() {
    if (document.pointerLockElement === this.canvas) document.exitPointerLock();
    if (this.animationFrame !== null) cancelAnimationFrame(this.animationFrame);
    this.animationFrame = null;
    this.matchState = 'lobby';
    this.challengeOpen = false;
    this.keys.clear();
    document.getElementById('battle-challenge').hidden = true;
    document.getElementById('battle-game').hidden = true;
    document.getElementById('battle-lobby').hidden = false;
    document.getElementById('battle-overlay').hidden = true;
    if (this.worldEntry) this.restoreWorldMount();
  }

  restoreWorldMount() {
    if (this.battleGameParent && this.battleGame.parentElement !== this.battleGameParent) {
      this.battleGameParent.appendChild(this.battleGame);
    }
    this.battleGame.classList.remove('world-mission-game');
    this.worldMount.hidden = true;
    document.getElementById('view-arena').classList.remove('world-battle-active');
    this.worldEntry = false;
    this.worldMission = null;
    this.aiming = false;
    this.crouching = false;
  }

  exitWorldMission() {
    const worldId = this.worldId;
    this.returnToLobby();
    if (window.WorldMap) window.WorldMap.openWorld(worldId);
    else if (window.App) window.App.showView('worlds');
  }

  showError(message) {
    const error = document.getElementById('battle-error');
    if (error) {
      error.textContent = message;
      error.hidden = false;
    }
  }

  reportWorldError(message) {
    if (window.VisualFx) window.VisualFx.toast(message, '⚠️', 'danger');
    else console.error(message);
  }
}

window.BattleZone = new BattleZoneController();

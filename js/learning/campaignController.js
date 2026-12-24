class CampaignController {
  constructor() {
    this.pageSize = 10;
    this.cursor = 0;
    this.currentChallenge = null;
    this.initialized = false;
  }

  open() {
    if (!this.initialized) this.initialize();
    if (!this.initialized) return;
    this.renderLanguages();
    this.renderTopics();
    this.renderProgress();
  }

  initialize() {
    const languageSelect = document.getElementById('campaign-language');
    const topicSelect = document.getElementById('campaign-topic');
    const missionList = document.getElementById('campaign-mission-list');
    const loadMore = document.getElementById('campaign-load-more');
    if (!languageSelect || !topicSelect || !missionList || !loadMore) return;

    languageSelect.addEventListener('change', () => {
      this.renderTopics();
      this.renderProgress();
    });
    topicSelect.addEventListener('change', () => {
      this.cursor = 0;
      this.renderMissionList(true);
      this.renderProgress();
    });
    loadMore.addEventListener('click', () => this.renderMissionList(false));
    this.initialized = true;
  }

  renderLanguages() {
    const select = document.getElementById('campaign-language');
    if (!select) return;
    const currentValue = select.value || 'javascript';
    select.innerHTML = window.Curriculum.getLanguages().map(language => {
      const accessible = window.GameState.isLanguageAccessible(language.id);
      const availability = language.available ? '' : ' — curriculum coming soon';
      const access = accessible ? '' : ' — premium locked';
      return `<option value="${this.escapeHtml(language.id)}" ${accessible ? '' : 'disabled'}>${this.escapeHtml(language.icon)} ${this.escapeHtml(language.name)}${availability}${access}</option>`;
    }).join('');
    select.value = window.Curriculum.getLanguages().some(language => language.id === currentValue) &&
      window.GameState.isLanguageAccessible(currentValue) ? currentValue : 'javascript';
  }

  renderTopics() {
    const languageId = document.getElementById('campaign-language').value;
    const select = document.getElementById('campaign-topic');
    const info = document.getElementById('campaign-curriculum-status');
    const topics = window.Curriculum.getTopics(languageId);
    this.cursor = 0;
    if (!select) return;
    select.innerHTML = topics.map(topic =>
      `<option value="${this.escapeHtml(topic.id)}">${this.escapeHtml(topic.stageTitle)} · ${this.escapeHtml(topic.title)}</option>`
    ).join('');
    if (info) {
      info.textContent = topics.length
        ? `${topics.length} topic available; ${topics.reduce((total, topic) => total + topic.missionCount, 0)} authored missions are currently registered. More can be added without changing the engine.`
        : 'No practical mission curriculum is registered for this language yet. Existing legacy progress remains available in Worlds.';
    }
    this.renderMissionList(true);
  }

  renderMissionList(reset) {
    const languageId = document.getElementById('campaign-language').value;
    const topicId = document.getElementById('campaign-topic').value;
    const topic = window.Curriculum.getTopic(languageId, topicId);
    const list = document.getElementById('campaign-mission-list');
    const loadMore = document.getElementById('campaign-load-more');
    if (!list || !loadMore) return;
    if (reset) {
      this.cursor = 0;
      list.innerHTML = '';
    }
    if (!topic) {
      list.innerHTML = '<p class="campaign-empty">Choose a language with a registered practical curriculum.</p>';
      loadMore.hidden = true;
      return;
    }
    const page = window.Curriculum.getMissionPage(languageId, topicId, {
      cursor: this.cursor,
      pageSize: this.pageSize
    });
    const rows = page.items.map(challenge => {
      const progress = window.GameState.data.learningProgress.missions[challenge.challengeId];
      const status = progress ? progress.status : 'pending';
      const attempts = progress ? progress.attempts : 0;
      return `<article class="campaign-mission-row">
        <div><span class="campaign-mission-difficulty">${this.escapeHtml(challenge.difficulty)}</span>
          <h3>${this.escapeHtml(challenge.title)}</h3>
          <p>${this.escapeHtml(challenge.description)}</p>
          <small>${attempts} attempt${attempts === 1 ? '' : 's'} · ${this.escapeHtml(status.toUpperCase())}</small>
        </div>
        <button type="button" class="btn-cyber-secondary" data-campaign-mission="${this.escapeHtml(challenge.challengeId)}">OPEN MISSION</button>
      </article>`;
    }).join('');
    if (reset) list.innerHTML = rows;
    else list.insertAdjacentHTML('beforeend', rows);
    this.cursor = page.nextCursor === null ? page.total : page.nextCursor;
    loadMore.hidden = !page.hasMore;
    list.querySelectorAll('[data-campaign-mission]').forEach(button => {
      button.addEventListener('click', () => this.openMission(button.dataset.campaignMission));
    });
  }

  openMission(challengeId) {
    const challenge = window.Curriculum.getMission(challengeId);
    const mount = document.getElementById('campaign-challenge');
    const feedback = document.getElementById('campaign-result');
    if (!challenge || !mount) return;
    if (!window.GameState.isLanguageAccessible(challenge.language)) {
      if (feedback) feedback.textContent = 'This language is currently locked.';
      return;
    }
    if (!window.Challenge || !window.CyberCodeEditor || !window.TestCaseRunner || !window.JsSandbox) {
      if (feedback) feedback.textContent = 'The JavaScript Worker execution modules are unavailable; code was not run.';
      return;
    }

    this.currentChallenge = challenge;
    if (feedback) feedback.textContent = 'Run the visible tests, then submit to record progress and earn a first-clear reward.';
    const mission = {
      id: challenge.challengeId,
      worldId: challenge.language,
      title: challenge.title,
      question: challenge.description,
      prompt: challenge.description,
      concept: challenge.topicTitle,
      conceptId: challenge.topicId,
      mode: 'write',
      starterCode: challenge.starterCode,
      entryFunction: challenge.entryFunction,
      testCases: challenge.visibleTestCases,
      hiddenTests: [],
      timeLimit: 2000,
      hints: challenge.hints,
      rewards: challenge.rewards,
      topicMissionCount: challenge.topicMissionCount,
      masterySuccessesRequired: challenge.masterySuccessesRequired,
      enableLegacyCombat: false
    };
    window.Challenge.renderChallenge(mount, mission, (success, result = {}) => {
      if (!success || !this.currentChallenge) return;
      const saved = window.GameState.recordLearningMissionResult(
        this.currentChallenge,
        true,
        result.score || 0
      );
      if (!saved.success) {
        if (feedback) feedback.textContent = 'Progress could not be saved. No reward was granted.';
        return;
      }
      const reward = saved.rewards;
      if (feedback) {
        feedback.textContent = saved.isFirstCompletion
          ? `Mission verified and saved. First-clear reward: +${reward.xp} XP, +${reward.coins} coins.`
          : `Replay verified and saved. First-clear reward was already claimed; best score updated by ${saved.scoreAdded}.`;
      }
      this.renderMissionList(true);
      this.renderProgress();
    });
  }

  renderProgress() {
    const languageId = document.getElementById('campaign-language')?.value || 'javascript';
    const topicId = document.getElementById('campaign-topic')?.value;
    const topic = topicId ? window.Curriculum.getTopic(languageId, topicId) : null;
    const progress = topic
      ? window.GameState.data.learningProgress.topics[`${languageId}:${topicId}`]
      : null;
    const status = progress ? progress.status : 'pending';
    const summary = document.getElementById('campaign-topic-progress');
    if (summary) {
      summary.textContent = topic
        ? `${status.toUpperCase()} · ${progress ? progress.completedCount : 0}/${topic.missionCount} completed · ${progress ? progress.masteredCount : 0}/${topic.missionCount} mastered`
        : 'Select an available topic to view progress.';
    }
  }

  escapeHtml(value) {
    return String(value || '').replace(/[&<>"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);
  }
}

window.CampaignController = new CampaignController();

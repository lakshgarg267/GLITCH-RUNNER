class CurriculumManager {
  constructor(curricula = window.LEARNING_CURRICULA || []) {
    this.curricula = new Map();
    this.missions = new Map();
    curricula.forEach(curriculum => this.registerCurriculum(curriculum));
  }

  registerCurriculum(curriculum) {
    if (!curriculum || typeof curriculum.languageId !== 'string' ||
        !Array.isArray(curriculum.stages) ||
        !(window.WORLDS_CONFIG || []).some(world => world.id === curriculum.languageId)) {
      throw new TypeError('A curriculum requires a languageId and stages array.');
    }

    const topicIds = new Set(this.getTopics(curriculum.languageId).map(topic =>
      `${curriculum.languageId}:${topic.id}`
    ));
    const missionIds = new Set();
    const normalizedMissions = [];
    curriculum.stages.forEach(stage => {
      if (!stage || typeof stage.id !== 'string' || !Array.isArray(stage.topics)) {
        throw new TypeError(`Invalid stage in ${curriculum.languageId} curriculum.`);
      }
      stage.topics.forEach(topic => {
        if (!topic || typeof topic.id !== 'string' || !Array.isArray(topic.missions)) {
          throw new TypeError(`Invalid topic in ${curriculum.languageId} curriculum.`);
        }
        const topicKey = `${curriculum.languageId}:${topic.id}`;
        if (topicIds.has(topicKey)) throw new TypeError(`Duplicate topic: ${topicKey}`);
        topicIds.add(topicKey);
        topic.missions.forEach(rawMission => {
          const mission = this.normalizeChallenge(rawMission, curriculum.languageId, topic, stage);
          if (missionIds.has(mission.challengeId) || this.missions.has(mission.challengeId)) {
            throw new TypeError(`Duplicate challengeId: ${mission.challengeId}`);
          }
          missionIds.add(mission.challengeId);
          normalizedMissions.push(mission);
        });
      });
    });

    normalizedMissions.forEach(mission => this.missions.set(mission.challengeId, mission));
    const existing = this.curricula.get(curriculum.languageId);
    this.curricula.set(curriculum.languageId, {
      languageId: curriculum.languageId,
      stages: existing ? existing.stages.concat(curriculum.stages) : curriculum.stages.slice()
    });
  }

  normalizeChallenge(raw, languageId, topic, stage) {
    const challenge = {
      ...raw,
      challengeId: raw.challengeId,
      providerId: raw.providerId,
      providerChallengeId: raw.providerChallengeId,
      title: raw.title,
      description: raw.description,
      language: raw.language || languageId,
      topicId: raw.topicId || topic.id,
      topicTitle: topic.title,
      stageId: stage.id,
      stageTitle: stage.title,
      difficulty: raw.difficulty || topic.difficulty,
      topicMissionCount: topic.missions.length,
      tags: Array.isArray(raw.tags) ? raw.tags.slice() : [],
      examples: Array.isArray(raw.examples) ? raw.examples.slice() : [],
      constraints: Array.isArray(raw.constraints) ? raw.constraints.slice() : [],
      starterCode: raw.starterCode,
      entryFunction: raw.entryFunction || 'solution',
      visibleTestCases: Array.isArray(raw.visibleTestCases) ? raw.visibleTestCases.slice() : [],
      hiddenTestCaseReference: raw.hiddenTestCaseReference || null,
      validationMethod: raw.validationMethod,
      hints: Array.isArray(raw.hints) ? raw.hints.slice() : [],
      explanation: raw.explanation,
      sourceUrl: raw.sourceUrl || null,
      license: raw.license,
      attribution: raw.attribution,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
      rewards: raw.rewards && typeof raw.rewards === 'object'
        ? { xp: raw.rewards.xp, coins: raw.rewards.coins }
        : { xp: 0, coins: 0 },
      masterySuccessesRequired: topic.masterySuccessesRequired || 2
    };
    const error = this.validateChallenge(challenge);
    if (error) throw new TypeError(`Invalid challenge ${challenge.challengeId || '(unknown)'}: ${error}`);
    return challenge;
  }

  validateChallenge(challenge) {
    const requiredStrings = [
      'challengeId', 'providerId', 'providerChallengeId', 'title', 'description',
      'language', 'topicId', 'difficulty', 'starterCode', 'entryFunction',
      'validationMethod', 'explanation', 'license', 'attribution', 'createdAt', 'updatedAt'
    ];
    if (requiredStrings.some(key => typeof challenge[key] !== 'string' || !challenge[key].trim())) {
      return 'required text fields must be non-empty strings';
    }
    if (!['beginner', 'foundation', 'intermediate', 'advanced', 'expert', 'real-world', 'interview']
      .includes(challenge.difficulty)) return 'unsupported difficulty';
    if (!Array.isArray(challenge.tags) || !Array.isArray(challenge.examples) ||
        !Array.isArray(challenge.constraints) || !Array.isArray(challenge.hints) ||
        !Array.isArray(challenge.visibleTestCases) || challenge.visibleTestCases.length === 0) {
      return 'tags, examples, constraints, hints, and visible test cases must be arrays';
    }
    if (challenge.hints.length === 0 || challenge.hints.some(hint => typeof hint !== 'string' || !hint.trim())) {
      return 'at least one valid hint is required';
    }
    if (challenge.visibleTestCases.some(testCase =>
      !testCase || !Object.prototype.hasOwnProperty.call(testCase, 'expected') ||
      !Array.isArray(testCase.input) || typeof testCase.description !== 'string'
    )) return 'visible tests require input, expected, and description';
    if (!challenge.rewards || !Number.isSafeInteger(challenge.rewards.xp) || challenge.rewards.xp < 0 ||
        !Number.isSafeInteger(challenge.rewards.coins) || challenge.rewards.coins < 0) {
      return 'rewards must be non-negative safe integers';
    }
    if (!Number.isSafeInteger(challenge.masterySuccessesRequired) ||
        challenge.masterySuccessesRequired < 1) return 'mastery threshold must be a positive integer';
    return null;
  }

  getLanguages() {
    return window.WORLDS_CONFIG.map(world => ({
      id: world.id,
      name: world.name,
      icon: world.icon,
      tier: world.tier,
      available: this.curricula.has(world.id)
    }));
  }

  getTopics(languageId) {
    const curriculum = this.curricula.get(languageId);
    if (!curriculum) return [];
    return curriculum.stages.flatMap(stage => stage.topics.map(topic => ({
      ...topic,
      stageId: stage.id,
      stageTitle: stage.title,
      missionCount: topic.missions.length
    })));
  }

  getTopic(languageId, topicId) {
    return this.getTopics(languageId).find(topic => topic.id === topicId) || null;
  }

  getMissionPage(languageId, topicId, options = {}) {
    const topic = this.getTopic(languageId, topicId);
    if (!topic) return { items: [], total: 0, nextCursor: null, hasMore: false };
    const pageSize = Math.max(1, Math.min(50, Math.floor(Number(options.pageSize) || 10)));
    const cursor = Math.max(0, Math.floor(Number(options.cursor) || 0));
    const items = topic.missions.slice(cursor, cursor + pageSize)
      .map(mission => this.missions.get(mission.challengeId))
      .filter(Boolean);
    const nextCursor = cursor + items.length;
    return {
      items,
      total: topic.missionCount,
      nextCursor: nextCursor < topic.missionCount ? nextCursor : null,
      hasMore: nextCursor < topic.missionCount
    };
  }

  getMission(challengeId) {
    return this.missions.get(challengeId) || null;
  }
}

window.CurriculumManager = CurriculumManager;
window.Curriculum = new CurriculumManager();

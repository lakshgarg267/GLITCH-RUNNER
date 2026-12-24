class ProviderRegistry {
  constructor() {
    this.providers = new Map();
    this.cache = new Map();
    this.cacheTtlMs = 300000;
  }

  register(provider) {
    if (!provider || typeof provider.id !== 'string' || typeof provider.fetchQuestions !== 'function') {
      throw new TypeError('Provider must have an id and fetchQuestions().');
    }
    this.providers.set(provider.id, provider);
    this.cache.clear();
  }

  getProviderIds() {
    return Array.from(this.providers.keys());
  }

  async fetchQuestions(criteria = {}) {
    const key = JSON.stringify(criteria);
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.createdAt < this.cacheTtlMs) {
      return { questions: cached.questions.slice(), failures: [] };
    }
    const failures = [];
    const collected = [];
    for (const provider of this.providers.values()) {
      if (criteria.requireComplete && provider.contentType !== 'complete') continue;
      if (typeof provider.supports === 'function' && !provider.supports(criteria)) continue;
      try {
        const questions = await provider.fetchQuestions(criteria);
        const eligible = Array.isArray(questions)
          ? questions.filter(question => !criteria.requireComplete || this.isCompleteQuestion(question))
          : [];
        collected.push(...eligible);
      } catch (error) {
        failures.push({ providerId: provider.id, error: error.message || 'provider-error' });
      }
    }
    const unique = this.deduplicate(collected);
    if (unique.length) this.cache.set(key, { questions: unique, createdAt: Date.now() });
    return { questions: unique, failures };
  }

  isCompleteQuestion(question) {
    if (!(question &&
      question.contentType === 'complete' &&
      question.runnable === true &&
      typeof question.starterCode === 'string' && question.starterCode.trim() &&
      typeof question.statement === 'string' && question.statement.trim() &&
      typeof question.inputFormat === 'string' && question.inputFormat.trim() &&
      typeof question.outputFormat === 'string' && question.outputFormat.trim() &&
      Array.isArray(question.constraints) &&
      Array.isArray(question.examples) && question.examples.length > 0 &&
      Array.isArray(question.testCases) && question.testCases.length > 0 &&
      typeof question.license === 'string' && question.license.trim())) return false;
    if (!question.examples.every(example =>
      example && typeof example.input === 'string' && typeof example.output === 'string'
    )) return false;
    return question.language === 'html'
      ? question.testCases.every(testCase =>
        testCase && Array.isArray(testCase.checks) && testCase.checks.length > 0
      )
      : question.testCases.every(testCase =>
        testCase && typeof testCase.stdin === 'string' &&
        typeof testCase.expectedOutput === 'string'
      );
  }

  deduplicate(questions) {
    const seenIds = new Set();
    const seenPrompts = new Set();
    const unique = [];
    questions.forEach(question => {
      if (!question || typeof question.id !== 'string') return;
      const idFingerprint = `${question.language || ''}:${question.id}`.toLowerCase();
      const hasCompletePrompt = ['statement', 'inputFormat', 'outputFormat']
        .every(field => typeof question[field] === 'string' && question[field].trim());
      const promptFingerprint = hasCompletePrompt
        ? [
          question.language || '',
          question.statement,
          question.inputFormat,
          question.outputFormat
        ].join('\u001f').replace(/\s+/g, ' ').trim().toLowerCase()
        : null;
      if (seenIds.has(idFingerprint) || (promptFingerprint && seenPrompts.has(promptFingerprint))) return;
      seenIds.add(idFingerprint);
      if (promptFingerprint) seenPrompts.add(promptFingerprint);
      unique.push(question);
    });
    return unique;
  }
}

window.ProviderRegistry = ProviderRegistry;
window.CodePracticeProviders = new ProviderRegistry();

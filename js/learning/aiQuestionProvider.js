(function () {
  const config = window.GLITCH_RUNNER_AI_PROVIDER_CONFIG;
  const status = { configured: false, message: 'AI generation is off; no backend endpoint is configured.' };
  window.AIQuestionProviderStatus = status;
  if (!config) return;

  const keys = Object.keys(config);
  if (keys.some(key => !['endpoint'].includes(key)) ||
    typeof config.endpoint !== 'string' ||
    !config.endpoint.startsWith('/api/') ||
    config.endpoint.startsWith('//')) {
    status.message = 'AI generation is disabled: configure a same-origin /api/ endpoint without frontend credentials.';
    return;
  }

  let endpoint;
  try {
    endpoint = new URL(config.endpoint, window.location.href);
  } catch (error) {
    status.message = 'AI generation is disabled: the configured endpoint is invalid.';
    return;
  }
  if (!['http:', 'https:'].includes(endpoint.protocol) ||
    endpoint.origin !== window.location.origin || endpoint.username || endpoint.password) {
    status.message = 'AI generation is disabled: only a same-origin HTTP(S) backend endpoint is allowed.';
    return;
  }

  const requiredText = (value, maxLength) =>
    typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength;

  function validateQuestion(question, criteria) {
    if (!question || typeof question !== 'object' ||
      !/^ai-[a-z0-9][a-z0-9-]{5,100}$/i.test(question.id || '') ||
      question.language !== criteria.language ||
      question.difficulty !== criteria.level ||
      question.topic !== criteria.topic ||
      !requiredText(question.title, 120) ||
      !requiredText(question.statement, 12000) ||
      !requiredText(question.inputFormat, 3000) ||
      !requiredText(question.outputFormat, 3000) ||
      !requiredText(question.starterCode, 12000) ||
      !Array.isArray(question.constraints) || !question.constraints.length ||
      question.constraints.some(item => !requiredText(item, 500)) ||
      !Array.isArray(question.examples) || !question.examples.length ||
      question.examples.some(example => !example ||
        !requiredText(example.input, 4000) || !requiredText(example.output, 4000)) ||
      !Array.isArray(question.testCases) || !question.testCases.length ||
      question.testCases.length > 100) return false;

    if (criteria.language === 'html') {
      if (!question.testCases.every(testCase =>
        testCase && requiredText(testCase.description, 200) &&
        ['sample', 'hidden'].includes(testCase.visibility) &&
        Array.isArray(testCase.checks) && testCase.checks.length > 0 &&
        testCase.checks.every(check => check && requiredText(check.selector, 300))
      )) return false;
    } else if (!question.testCases.every(testCase =>
      testCase && requiredText(testCase.description, 200) &&
      ['sample', 'hidden'].includes(testCase.visibility) &&
      testCase && typeof testCase.stdin === 'string' &&
      typeof testCase.expectedOutput === 'string' &&
      testCase.stdin.length <= 12000 && testCase.expectedOutput.length <= 12000
    )) {
      return false;
    }

    const samples = question.testCases.filter(testCase => testCase.visibility === 'sample');
    if (!samples.length) return false;
    return question.examples.every(example => samples.some(testCase =>
      criteria.language === 'html'
        ? true
        : testCase.stdin === example.input &&
          testCase.expectedOutput.replace(/\r\n/g, '\n').trimEnd() === example.output.replace(/\r\n/g, '\n').trimEnd()
    ));
  }

  const provider = {
    id: 'configured-ai-generator',
    name: 'AI-generated questions',
    contentType: 'complete',
    supports: criteria => Boolean(criteria.requireComplete && criteria.language && criteria.level && criteria.topic),
    async fetchQuestions(criteria) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 30000);
      try {
        const response = await fetch(endpoint.href, {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            language: criteria.language,
            difficulty: criteria.level,
            topic: criteria.topic,
            count: 1
          })
        });
        if (!response.ok) throw new Error(`AI backend HTTP ${response.status}`);
        const payload = await response.json();
        if (!payload || !Array.isArray(payload.questions)) {
          throw new Error('AI backend returned an invalid question response.');
        }
        const questions = [];
        const ids = new Set();
        const fingerprints = new Set();
        payload.questions.forEach(question => {
          if (!validateQuestion(question, criteria)) return;
          const fingerprint = [
            question.language, question.statement, question.inputFormat, question.outputFormat
          ].join('\u001f').replace(/\s+/g, ' ').trim().toLowerCase();
          if (ids.has(question.id) || fingerprints.has(fingerprint)) return;
          ids.add(question.id);
          fingerprints.add(fingerprint);
          questions.push({
            ...question,
            contentType: 'complete',
            runnable: true,
            source: 'AI-generated',
            license: 'AI-generated; verify content and reuse rights',
            attribution: 'AI-generated question; review before reuse',
            generated: true,
            starterCode: typeof question.starterCode === 'string' ? question.starterCode : ''
          });
        });
        if (payload.questions.length && !questions.length) {
          throw new Error('AI backend returned no complete, valid, non-duplicate questions.');
        }
        return questions;
      } catch (error) {
        if (error.name === 'AbortError') throw new Error('AI question generation timed out.');
        throw error;
      } finally {
        clearTimeout(timeout);
      }
    }
  };

  status.configured = true;
  status.message = 'AI generation is configured through the same-origin backend; generated questions are labeled and validated.';
  window.CodePracticeProviders.register(provider);
})();

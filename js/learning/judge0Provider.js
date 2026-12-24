(function () {
  const defaultApiBase = 'https://ce.judge0.com';
  const config = window.GLITCH_RUNNER_JUDGE0_CONFIG;
  let apiBase = defaultApiBase;
  let configurationError = null;
  if (config !== undefined) {
    try {
      if (!config || typeof config !== 'object' ||
        Object.keys(config).some(key => key !== 'endpoint') ||
        typeof config.endpoint !== 'string' ||
        !config.endpoint.startsWith('/api/') ||
        config.endpoint.startsWith('//')) {
        throw new Error('Configure only a same-origin /api/ endpoint; never put credentials in the browser.');
      }
      const endpoint = new URL(config.endpoint, window.location.href);
      if (endpoint.origin !== window.location.origin || endpoint.username || endpoint.password ||
        endpoint.search || endpoint.hash) {
        throw new Error('Judge0 proxy endpoint must be a same-origin path without credentials or query parameters.');
      }
      apiBase = endpoint.href.replace(/\/+$/, '');
    } catch (error) {
      configurationError = error.message || 'Invalid Judge0 proxy configuration.';
    }
  }
  window.Judge0ExecutionStatus = {
    mode: config === undefined ? 'public-community-instance' : 'same-origin-proxy',
    configured: config !== undefined && !configurationError,
    message: configurationError || (config === undefined
      ? 'No execution proxy is configured. Direct requests to public Judge0 CE may be blocked by browser CORS; live execution is not guaranteed.'
      : 'Using the configured same-origin Judge0 proxy; live execution depends on that proxy being available.')
  };
  const runtimePatterns = {
    javascript: /^JavaScript \(Node\.js /i,
    python: /^Python \(3\./i,
    c: /^C \(GCC /i,
    cpp: /^C\+\+ \(GCC /i,
    java: /^Java \((?:JDK|OpenJDK) /i,
    csharp: /^C# \(Mono /i,
    go: /^Go \(/i,
    ruby: /^Ruby \(/i,
    swift: /^Swift \(/i
  };
  let runtimeIds = null;
  let runtimeLoad = null;

  function compareVersions(left, right) {
    const leftParts = (left.match(/\d+/g) || []).map(Number);
    const rightParts = (right.match(/\d+/g) || []).map(Number);
    for (let index = 0; index < Math.max(leftParts.length, rightParts.length); index++) {
      const difference = (leftParts[index] || 0) - (rightParts[index] || 0);
      if (difference) return difference;
    }
    return 0;
  }

  function normalizeOutput(value) {
    return String(value || '').replace(/\r\n/g, '\n').trimEnd();
  }

  function endpointUrl(path) {
    return `${apiBase}/${path}`;
  }

  function formatExecutionFailure(result) {
    const status = result.status?.description || 'Unknown execution status';
    const run = result.run || result;
    const detail = run.compile_output || run.stderr || run.message || '';
    return detail ? `${status}: ${detail.trim()}` : status;
  }

  function normalizeTransportError(error) {
    if (error && error.name === 'TypeError' && /failed to fetch|load failed/i.test(error.message || '')) {
      return new Error('Judge0 returned no HTTP response. Check network access, browser CORS, and any configured proxy.');
    }
    return error;
  }

  async function loadRuntimes() {
    if (runtimeIds) return runtimeIds;
    if (runtimeLoad) return runtimeLoad;
    runtimeLoad = (async () => {
      if (configurationError) throw new Error(configurationError);
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      try {
        const response = await fetch(endpointUrl('languages'), {
          headers: { Accept: 'application/json' },
          signal: controller.signal
        });
        if (!response.ok) throw new Error(`Judge0 language discovery HTTP ${response.status}`);
        const languages = await response.json();
        if (!Array.isArray(languages)) throw new Error('Judge0 returned an invalid language catalogue.');
        const selected = {};
        Object.keys(runtimePatterns).forEach(language => {
          const candidates = languages.filter(item =>
            item && Number.isInteger(item.id) && typeof item.name === 'string' &&
            runtimePatterns[language].test(item.name)
          );
          candidates.sort((left, right) => compareVersions(right.name, left.name));
          if (candidates.length) selected[language] = candidates[0].id;
        });
        runtimeIds = selected;
        return selected;
      } catch (error) {
        if (error.name === 'AbortError') throw new Error('Judge0 language discovery timed out.');
        throw normalizeTransportError(error);
      } finally {
        clearTimeout(timeout);
        runtimeLoad = null;
      }
    })();
    return runtimeLoad;
  }

  window.Judge0Execution = {
    loadRuntimes,
    async execute(language, sourceCode, stdin = '') {
      if (language === 'html') {
        throw new Error('HTML is rendered in a sandboxed browser frame, not executed by Judge0.');
      }
      const runtimes = await loadRuntimes();
      const languageId = runtimes[language];
      if (!languageId) throw new Error(`Judge0 did not list a supported runtime for ${language}.`);
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 30000);
      try {
        const response = await fetch(endpointUrl('submissions?base64_encoded=false&wait=true'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            source_code: sourceCode,
            language_id: languageId,
            stdin,
            cpu_time_limit: 3,
            cpu_extra_time: 1,
            wall_time_limit: 5,
            memory_limit: 128000
          })
        });
        if (response.status === 403) {
          throw new Error('Judge0 denied this request (HTTP 403). Check provider access/configuration.');
        }
        if (response.status === 429) {
          throw new Error('Judge0 rate limit reached. Wait before submitting more code.');
        }
        if (!response.ok) throw new Error(`Judge0 execution HTTP ${response.status}`);
        return await response.json();
      } catch (error) {
        if (error.name === 'AbortError') throw new Error('Judge0 execution timed out after 30 seconds.');
        throw normalizeTransportError(error);
      } finally {
        clearTimeout(timeout);
      }
    },
    async executeTestCases(language, sourceCode, testCases, onProgress) {
      if (!Array.isArray(testCases) || !testCases.length) {
        throw new TypeError('At least one test case is required.');
      }
      const results = [];
      for (let index = 0; index < testCases.length; index++) {
        const testCase = testCases[index];
        if (typeof onProgress === 'function') {
          onProgress({ index: index + 1, total: testCases.length });
        }
        const response = await this.execute(language, sourceCode, testCase.stdin);
        const statusId = response.status?.id;
        const run = response.run || response;
        if (statusId !== 3) {
          results.push({
            description: testCase.visibility === 'hidden' ? 'Hidden test' : testCase.description,
            passed: false,
            status: formatExecutionFailure(response),
            output: '',
            error: run.compile_output || run.stderr || run.message || ''
          });
          break;
        }
        const output = run.stdout || '';
        const passed = normalizeOutput(output) === normalizeOutput(testCase.expectedOutput);
        results.push({
          description: testCase.visibility === 'hidden' ? 'Hidden test' : testCase.description,
          passed,
          status: passed ? 'Accepted' : 'Wrong Answer',
          output: testCase.visibility === 'hidden' ? '' : output,
          error: ''
        });
      }
      return {
        allPassed: results.length === testCases.length && results.every(result => result.passed),
        results
      };
    }
  };
})();

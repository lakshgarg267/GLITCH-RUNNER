const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const registrySource = fs.readFileSync(
  path.join(__dirname, '..', 'js', 'learning', 'providerRegistry.js'),
  'utf8'
);
const aiSource = fs.readFileSync(
  path.join(__dirname, '..', 'js', 'learning', 'aiQuestionProvider.js'),
  'utf8'
);

function createContext(config, payload) {
  const requests = [];
  const context = {
    window: {
      GLITCH_RUNNER_AI_PROVIDER_CONFIG: config,
      location: {
        href: 'https://game.example/index.html',
        origin: 'https://game.example'
      }
    },
    URL,
    AbortController,
    setTimeout,
    clearTimeout,
    fetch: async (url, options) => {
      requests.push({ url, options });
      return { ok: true, json: async () => payload };
    },
    JSON,
    Map,
    Set,
    Object,
    Array,
    String,
    Boolean,
    Error,
    TypeError
  };
  vm.createContext(context);
  vm.runInContext(registrySource, context);
  vm.runInContext(aiSource, context);
  return { context, requests };
}

const validQuestion = {
  id: 'ai-signal-sum-example-v1',
  language: 'javascript',
  difficulty: 'beginner',
  topic: 'arrays',
  title: 'Signal Sum Example',
  statement: 'Read two integers and print their sum.',
  inputFormat: 'One line contains two space-separated integers a and b.',
  outputFormat: 'Print a + b.',
  starterCode: "const fs = require('fs');\n// Read input and print the sum.\n",
  constraints: ['-1000 <= a, b <= 1000'],
  examples: [{ input: '2 3\n', output: '5\n' }],
  testCases: [
    { stdin: '2 3\n', expectedOutput: '5\n', visibility: 'sample', description: 'Positive values' },
    { stdin: '-2 3\n', expectedOutput: '1\n', visibility: 'hidden', description: 'Signed values' }
  ]
};

async function run() {
  const disabled = createContext(undefined, { questions: [] });
  assert.strictEqual(disabled.context.window.CodePracticeProviders.getProviderIds().length, 0);
  assert.strictEqual(disabled.context.window.AIQuestionProviderStatus.configured, false);
  console.log('PASS AI provider stays inactive without backend configuration');

  const secretConfig = createContext({
    endpoint: '/api/questions/generate',
    apiKey: 'must-not-be-accepted'
  }, { questions: [validQuestion] });
  assert.strictEqual(secretConfig.context.window.CodePracticeProviders.getProviderIds().length, 0);
  assert.match(secretConfig.context.window.AIQuestionProviderStatus.message, /without frontend credentials/);
  assert.strictEqual(secretConfig.requests.length, 0);
  console.log('PASS frontend API-key configuration is rejected and causes no request');

  const payload = {
    questions: [
      validQuestion,
      { ...validQuestion, id: 'ai-duplicate-with-new-id-v1' },
      { ...validQuestion, id: 'ai-incomplete-v1', testCases: [] },
      { ...validQuestion, id: 'ai-missing-starter-v1', starterCode: '' }
    ]
  };
  const configured = createContext({ endpoint: '/api/questions/generate' }, payload);
  const result = await configured.context.window.CodePracticeProviders.fetchQuestions({
    language: 'javascript',
    level: 'beginner',
    topic: 'arrays',
    requireComplete: true
  });
  assert.strictEqual(configured.requests.length, 1);
  assert.strictEqual(configured.requests[0].url, 'https://game.example/api/questions/generate');
  assert.strictEqual(configured.requests[0].options.credentials, 'same-origin');
  assert.strictEqual(configured.requests[0].options.headers.Authorization, undefined);
  assert.strictEqual(configured.requests[0].options.headers['X-Auth-Token'], undefined);
  assert.strictEqual(result.questions.length, 1);
  assert.strictEqual(result.questions[0].source, 'AI-generated');
  assert.strictEqual(result.questions[0].generated, true);
  assert.strictEqual(result.questions[0].license, 'AI-generated; verify content and reuse rights');
  assert.ok(result.questions[0].starterCode.trim());
  console.log('PASS AI questions are complete-validated, duplicate-filtered, labeled, and fetched without frontend credentials');

  const crossOrigin = createContext({ endpoint: 'https://other.example/generate' }, { questions: [validQuestion] });
  assert.strictEqual(crossOrigin.context.window.CodePracticeProviders.getProviderIds().length, 0);
  assert.strictEqual(crossOrigin.requests.length, 0);
  console.log('PASS cross-origin AI endpoint is rejected');
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});

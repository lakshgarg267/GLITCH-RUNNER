const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const source = fs.readFileSync(
  path.join(__dirname, '..', 'js', 'learning', 'judge0Provider.js'),
  'utf8'
);

function createProvider(config) {
  const requests = [];
  const context = {
    window: {
      GLITCH_RUNNER_JUDGE0_CONFIG: config,
      location: { href: 'https://game.example/index.html', origin: 'https://game.example' }
    },
    fetch: async (url, options = {}) => {
      requests.push({ url, options });
      if (url.endsWith('/languages')) {
        return {
          ok: true,
          json: async () => [{ id: 102, name: 'JavaScript (Node.js 22.08.0)' }]
        };
      }
      return {
        ok: true,
        json: async () => ({
          status: { id: 3, description: 'Accepted' },
          run: { stdout: '1\n', stderr: '', compile_output: '' }
        })
      };
    },
    AbortController,
    setTimeout,
    clearTimeout,
    URL,
    JSON,
    Number,
    Object,
    Math,
    String
  };
  vm.createContext(context);
  vm.runInContext(source, context);
  return { execution: context.window.Judge0Execution, status: context.window.Judge0ExecutionStatus, requests };
}

async function run() {
  const proxy = createProvider({ endpoint: '/api/judge0' });
  assert.strictEqual(proxy.status.mode, 'same-origin-proxy');
  assert.strictEqual(proxy.status.configured, true);
  assert.deepStrictEqual(
    JSON.parse(JSON.stringify(await proxy.execution.loadRuntimes())),
    { javascript: 102 }
  );
  const result = await proxy.execution.execute('javascript', 'console.log(1)', '');
  assert.strictEqual(result.status.id, 3);
  assert.strictEqual(proxy.requests[0].url, 'https://game.example/api/judge0/languages');
  assert.strictEqual(
    proxy.requests[1].url,
    'https://game.example/api/judge0/submissions?base64_encoded=false&wait=true'
  );
  assert.strictEqual(proxy.requests[1].options.headers.Authorization, undefined);
  assert.strictEqual(proxy.requests[1].options.headers['X-Auth-Token'], undefined);
  console.log('PASS configured same-origin Judge0 proxy handles discovery and execution without frontend credentials');

  const invalid = createProvider({
    endpoint: 'https://external.example/api/judge0',
    apiKey: 'must-not-be-accepted'
  });
  assert.strictEqual(invalid.status.configured, false);
  await assert.rejects(() => invalid.execution.loadRuntimes(), /same-origin \/api\//);
  assert.strictEqual(invalid.requests.length, 0);
  console.log('PASS external endpoint and browser credential configuration are rejected before network access');
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});

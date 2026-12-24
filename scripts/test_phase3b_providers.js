const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const source = fs.readFileSync(
  path.join(__dirname, '..', 'js', 'learning', 'providerRegistry.js'),
  'utf8'
);
const context = { window: {}, Map };
vm.createContext(context);
vm.runInContext(source, context);

async function run() {
  const registry = new context.window.ProviderRegistry();
  let firstCalls = 0;
  let fallbackCalls = 0;
  registry.register({
    id: 'unavailable-fixture',
    async fetchQuestions() {
      firstCalls++;
      throw new Error('fixture timeout');
    }
  });
  registry.register({
    id: 'fallback-fixture',
    async fetchQuestions() {
      fallbackCalls++;
      return [
        {
          id: 'a', source: 'fixture', title: 'Same title', topic: 'arrays',
          statement: 'Add two integers.', inputFormat: 'Two integers.', outputFormat: 'Their sum.'
        },
        {
          id: 'a', source: 'fixture', title: 'Duplicate stable id', topic: 'arrays',
          statement: 'Different content with duplicate ID.', inputFormat: 'Input.', outputFormat: 'Output.'
        },
        {
          id: 'c', source: 'fixture', title: 'Other title', topic: 'strings',
          statement: 'Reverse a word.', inputFormat: 'One word.', outputFormat: 'Reversed word.'
        },
        {
          id: 'd', source: 'fixture', title: 'Different title, duplicate problem', topic: 'arrays',
          statement: 'Add two integers.', inputFormat: 'Two integers.', outputFormat: 'Their sum.'
        }
      ];
    }
  });

  const criteria = { language: 'python', level: 'beginner', topic: 'arrays' };
  const first = await registry.fetchQuestions(criteria);
  assert.strictEqual(first.questions.length, 2);
  assert.strictEqual(first.failures.length, 1);
  assert.strictEqual(first.failures[0].providerId, 'unavailable-fixture');
  assert.strictEqual(firstCalls, 1);
  assert.strictEqual(fallbackCalls, 1);

  const second = await registry.fetchQuestions(criteria);
  assert.strictEqual(second.questions.length, 2);
  assert.strictEqual(second.failures.length, 0);
  assert.strictEqual(firstCalls, 1);
  assert.strictEqual(fallbackCalls, 1);

  const providers = registry.getProviderIds();
  assert.strictEqual(providers.join(','), 'unavailable-fixture,fallback-fixture');

  const combined = new context.window.ProviderRegistry();
  combined.register({
    id: 'local-fixture',
    contentType: 'complete',
    async fetchQuestions() {
      return [{
        id: 'local-one',
        language: 'python',
        title: 'Local complete question',
        statement: 'Count values in a local sequence.',
        inputFormat: 'A sequence.',
        outputFormat: 'A count.',
        starterCode: 'print(0)',
        constraints: [],
        examples: [{ input: '1', output: '1' }],
        testCases: [{ stdin: '1', expectedOutput: '1' }],
        contentType: 'complete',
        runnable: true,
        license: 'fixture'
      }];
    }
  });
  combined.register({
    id: 'supplemental-fixture',
    contentType: 'complete',
    async fetchQuestions() {
      return [{
        id: 'supplemental-one',
        language: 'python',
        title: 'Supplemental complete question',
        statement: 'Find a value in a remote sequence.',
        inputFormat: 'A remote sequence.',
        outputFormat: 'A found value.',
        starterCode: 'print(1)',
        constraints: [],
        examples: [{ input: '2', output: '2' }],
        testCases: [{ stdin: '2', expectedOutput: '2' }],
        contentType: 'complete',
        runnable: true,
        license: 'fixture'
      }];
    }
  });
  const combinedResult = await combined.fetchQuestions({ requireComplete: true, language: 'python' });
  assert.strictEqual(combinedResult.questions.length, 2);
  assert.strictEqual(combinedResult.failures.length, 0);

  const lateRegistry = new context.window.ProviderRegistry();
  lateRegistry.register({ id: 'initial', async fetchQuestions() { return [{ id: 'initial' }]; } });
  assert.strictEqual((await lateRegistry.fetchQuestions({ language: 'python' })).questions.length, 1);
  lateRegistry.register({ id: 'registered-later', async fetchQuestions() { return [{ id: 'later' }]; } });
  assert.strictEqual((await lateRegistry.fetchQuestions({ language: 'python' })).questions.length, 2);

  console.log('PASS provider fallback reports the failed provider and returns fallback results');
  console.log('PASS provider duplicate detection removes duplicate IDs and repeated complete problem content');
  console.log('PASS complete-question providers are aggregated instead of stopping at the first available source');
  console.log('PASS registering an additional source invalidates stale cached question results');
  console.log('PASS provider cache avoids a repeated fetch for the same criteria');
  console.log('NOTE fixture providers are unit-test doubles, not external provider integrations.');
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});

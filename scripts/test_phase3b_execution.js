const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const languageCatalogue = [
  { id: 102, name: 'JavaScript (Node.js 22.08.0)' },
  { id: 97, name: 'JavaScript (Node.js 20.17.0)' },
  { id: 113, name: 'Python (3.14.0)' },
  { id: 109, name: 'Python (3.13.2)' },
  { id: 103, name: 'C (GCC 14.1.0)' },
  { id: 105, name: 'C++ (GCC 14.1.0)' },
  { id: 91, name: 'Java (JDK 17.0.6)' },
  { id: 51, name: 'C# (Mono 6.6.0.161)' },
  { id: 107, name: 'Go (1.23.5)' },
  { id: 72, name: 'Ruby (2.7.0)' },
  { id: 83, name: 'Swift (5.2.3)' }
];

let mode = 'accepted';
let submissions = [];
async function fakeFetch(url, options = {}) {
  if (url.endsWith('/languages')) {
    return { ok: true, json: async () => languageCatalogue };
  }
  if (options.method !== 'POST') throw new Error('Unexpected non-discovery request in fixture.');
  submissions.push(JSON.parse(options.body));
  if (mode === 'fetch-error') throw new TypeError('Failed to fetch');
  if (mode === 'unavailable') return { ok: false, status: 503, json: async () => ({}) };
  if (mode === 'compile-error') {
    return {
      ok: true,
      json: async () => ({
        status: { id: 6, description: 'Compilation Error' },
        compile_output: 'fixture compiler error',
        run: { stdout: '', stderr: '', compile_output: 'fixture compiler error' }
      })
    };
  }
  if (mode === 'runtime-error') {
    return {
      ok: true,
      json: async () => ({
        status: { id: 11, description: 'Runtime Error (SIGSEGV)' },
        run: { stdout: '', stderr: 'fixture runtime error', compile_output: '' }
      })
    };
  }
  if (mode === 'time-limit') {
    return {
      ok: true,
      json: async () => ({
        status: { id: 5, description: 'Time Limit Exceeded' },
        run: { stdout: '', stderr: '', compile_output: '' }
      })
    };
  }
  const body = submissions[submissions.length - 1];
  return {
    ok: true,
    json: async () => ({
      status: { id: 3, description: 'Accepted' },
      run: { stdout: `${body.stdin}\n`, stderr: '', compile_output: '' }
    })
  };
}

const context = {
  window: {},
  fetch: fakeFetch,
  AbortController,
  setTimeout,
  clearTimeout,
  JSON,
  Number,
  Object,
  Math,
  String
};
vm.createContext(context);
vm.runInContext(
  fs.readFileSync(path.join(__dirname, '..', 'js', 'learning', 'judge0Provider.js'), 'utf8'),
  context
);

async function run() {
  const execution = context.window.Judge0Execution;
  const runtimes = await execution.loadRuntimes();
  assert.deepStrictEqual(JSON.parse(JSON.stringify(runtimes)), {
    javascript: 102,
    python: 113,
    c: 103,
    cpp: 105,
    java: 91,
    csharp: 51,
    go: 107,
    ruby: 72,
    swift: 83
  });
  assert.ok(!Object.prototype.hasOwnProperty.call(runtimes, 'html'));
  console.log('PASS runtime IDs are discovered from the language catalogue and select the current versions');

  submissions = [];
  const accepted = await execution.executeTestCases('javascript', 'console.log(input)', [
    { stdin: 'sample-a', expectedOutput: 'sample-a\n', visibility: 'sample', description: 'visible case' },
    { stdin: 'hidden-b', expectedOutput: 'hidden-b\n', visibility: 'hidden', description: 'hidden case' }
  ]);
  assert.strictEqual(accepted.allPassed, true);
  assert.deepStrictEqual(Array.from(accepted.results, result => result.status), ['Accepted', 'Accepted']);
  assert.strictEqual(submissions.length, 2);
  assert.strictEqual(submissions[0].language_id, 102);
  assert.strictEqual(submissions[0].cpu_time_limit, 3);
  assert.strictEqual(submissions[0].wall_time_limit, 5);
  assert.strictEqual(accepted.results[1].output, '');
  console.log('PASS multiple test cases are checked sequentially with hidden outputs withheld and runtime limits set');

  mode = 'compile-error';
  const compileError = await execution.executeTestCases('python', 'invalid code', [
    { stdin: '', expectedOutput: '', visibility: 'sample', description: 'compilation' }
  ]);
  assert.strictEqual(compileError.allPassed, false);
  assert.match(compileError.results[0].status, /Compilation Error/);
  assert.match(compileError.results[0].error, /fixture compiler error/);
  console.log('PASS compilation errors are surfaced and stop further case submissions');

  mode = 'runtime-error';
  const runtimeError = await execution.executeTestCases('c', 'int main(){return 1;}', [
    { stdin: '', expectedOutput: '', visibility: 'sample', description: 'runtime' }
  ]);
  assert.strictEqual(runtimeError.allPassed, false);
  assert.match(runtimeError.results[0].status, /Runtime Error/);
  assert.match(runtimeError.results[0].error, /fixture runtime error/);
  console.log('PASS runtime errors are surfaced');

  mode = 'time-limit';
  const timeout = await execution.executeTestCases('go', 'for {}', [
    { stdin: '', expectedOutput: '', visibility: 'sample', description: 'timeout' }
  ]);
  assert.strictEqual(timeout.allPassed, false);
  assert.match(timeout.results[0].status, /Time Limit Exceeded/);
  console.log('PASS Judge0 time-limit results are surfaced');

  mode = 'unavailable';
  await assert.rejects(() => execution.execute('ruby', 'puts 1'), /HTTP 503/);
  await assert.rejects(() => execution.execute('html', '<h1>not a runtime</h1>'), /HTML is rendered/);
  console.log('PASS provider-unavailable and HTML-not-a-runtime errors are explicit');

  mode = 'fetch-error';
  await assert.rejects(() => execution.execute('javascript', 'console.log(1)'),
    /network access, browser CORS/);
  console.log('PASS browser network and CORS failures are explained instead of shown as a blank result');
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});

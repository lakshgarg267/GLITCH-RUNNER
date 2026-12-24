const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const context = { window: {}, Map, Set, Date, Math, AbortController };
vm.createContext(context);
['providerRegistry.js', 'codeforcesProvider.js', 'curatedCodingBank.js'].forEach(file => {
  vm.runInContext(fs.readFileSync(path.join(root, 'js', 'learning', file), 'utf8'), context);
});

const languages = ['javascript', 'python', 'c', 'java', 'cpp', 'csharp', 'go', 'ruby', 'swift'];
const levels = ['beginner', 'foundation', 'intermediate', 'advanced', 'expert'];
const bank = context.window.CURATED_CODING_BANK;
const registry = context.window.CodePracticeProviders;
const questionsById = new Map(bank.map(question => [question.id, question]));

function normalize(output) {
  return String(output).replace(/\r\n/g, '\n').trimEnd();
}

function referenceOutput(id, input) {
  const tokens = input.trim().split(/\s+/).filter(Boolean);
  if (id === 'gr-solar-array-total-v1') {
    return tokens.slice(1).reduce((sum, value) => sum + Number(value), 0);
  }
  if (id === 'gr-positive-panel-count-v1') {
    return tokens.slice(1).filter(value => Number(value) > 0).length;
  }
  if (id === 'gr-signal-clamp-v1') {
    return Math.max(Number(tokens[1]), Math.min(Number(tokens[2]), Number(tokens[0])));
  }
  if (id === 'gr-battery-threshold-v1') {
    const count = Number(tokens[0]);
    const threshold = Number(tokens[1]);
    return tokens.slice(2, 2 + count).filter(value => Number(value) >= threshold).length;
  }
  if (id === 'gr-balanced-airlock-v1') {
    const pairs = { ')': '(', ']': '[', '}': '{' };
    const stack = [];
    for (const char of input.trim()) {
      if ('([{'.includes(char)) stack.push(char);
      else if (stack.pop() !== pairs[char]) return 'NO';
    }
    return stack.length ? 'NO' : 'YES';
  }
  if (id === 'gr-first-unique-signal-v1') {
    const signal = input.trim();
    const frequencies = new Map();
    for (const char of signal) frequencies.set(char, (frequencies.get(char) || 0) + 1);
    return [...signal].find(char => frequencies.get(char) === 1) || '#';
  }
  if (id === 'gr-shortest-relay-route-v1' || id === 'gr-beacon-reachability-v1') {
    const count = Number(tokens[0]);
    const edgeCount = Number(tokens[1]);
    const graph = Array.from({ length: count }, () => []);
    let cursor = 2;
    for (let edge = 0; edge < edgeCount; edge++) {
      const from = Number(tokens[cursor++]) - 1;
      const to = Number(tokens[cursor++]) - 1;
      graph[from].push(to);
      graph[to].push(from);
    }
    const start = Number(tokens[cursor++]) - 1;
    const target = Number(tokens[cursor]) - 1;
    const distance = Array(count).fill(-1);
    distance[start] = 0;
    const queue = [start];
    for (let index = 0; index < queue.length; index++) {
      for (const next of graph[queue[index]]) {
        if (distance[next] === -1) {
          distance[next] = distance[queue[index]] + 1;
          queue.push(next);
        }
      }
    }
    return id === 'gr-shortest-relay-route-v1'
      ? distance[target]
      : distance[target] >= 0 ? 'YES' : 'NO';
  }
  if (id === 'gr-target-sum-routes-v1') {
    const count = Number(tokens[0]);
    const target = Number(tokens[1]);
    let prefix = 0;
    let ways = 0;
    let total = 0;
    const frequencies = new Map([[0, 1]]);
    for (const value of tokens.slice(2, 2 + count).map(Number)) {
      prefix += value;
      total += frequencies.get(prefix - target) || 0;
      frequencies.set(prefix, (frequencies.get(prefix) || 0) + 1);
    }
    return total;
  }
  if (id === 'gr-nonadjacent-power-v1') {
    let previousTwo = 0;
    let previousOne = 0;
    for (const value of tokens.slice(1).map(Number)) {
      const current = Math.max(previousOne, previousTwo + value);
      previousTwo = previousOne;
      previousOne = current;
    }
    return previousOne;
  }
  throw new Error(`No reference evaluator for ${id}`);
}

async function run() {
  assert.strictEqual(bank.length, 16);
  assert.strictEqual(questionsById.size, bank.length);
  assert.ok(bank.every(question =>
    question.statement && question.inputFormat && question.outputFormat &&
    question.constraints.length && question.examples.length && question.testCases.length &&
    question.license === 'GLITCH-RUNNER-ORIGINAL'
  ));
  console.log('PASS original question bank has 16 complete, uniquely identified problems with formats, constraints, examples, and tests');

  for (const language of languages) {
    for (const level of levels) {
      const question = bank.find(candidate =>
        candidate.difficulty === level && candidate.languageTopics[language]
      );
      assert.ok(question, `${language} is missing ${level} content`);
      const topic = question.languageTopics[language][0];
      const result = await registry.fetchQuestions({
        language, level, topic, requireComplete: true
      });
      assert.ok(result.questions.length >= 2, `${language}/${level}/${topic} should offer a non-singleton choice`);
      assert.ok(result.questions.every(item =>
        item.contentType === 'complete' && item.testCases.length > 0 && item.runnable
      ));
      assert.strictEqual(new Set(result.questions.map(item => item.id)).size, result.questions.length);
    }
  }
  console.log('PASS all nine compiled languages have at least two unique complete questions for every difficulty');

  const htmlTopics = new Set(bank.filter(question => question.languageTopics.html)
    .flatMap(question => question.languageTopics.html));
  const expectedHtmlTopics = [
    'document', 'elements', 'semantic', 'links', 'lists', 'tables', 'forms',
    'validation', 'accessibility', 'media', 'embedded', 'metadata', 'templates',
    'security', 'page-building'
  ];
  assert.deepStrictEqual(Array.from(htmlTopics).sort(), expectedHtmlTopics.sort());
  for (const level of levels) {
    assert.ok(bank.some(question => question.languageTopics.html && question.difficulty === level),
      `HTML is missing ${level} content`);
  }
  assert.ok(bank.filter(question => question.languageTopics.html)
    .every(question => question.testCases.every(testCase =>
      Array.isArray(testCase.checks) && testCase.checks.length
    )));
  console.log('PASS HTML has web-specific questions for all 15 HTML topics and all five difficulties');

  for (const question of bank.filter(item => !item.languageTopics.html)) {
    const samples = question.testCases.filter(testCase => testCase.visibility === 'sample');
    assert.ok(samples.length > 0, `${question.id} needs visible sample tests`);
    samples.forEach(testCase => {
      const example = question.examples.find(item =>
        item.input === testCase.stdin && normalize(item.output) === normalize(testCase.expectedOutput)
      );
      assert.ok(example, `${question.id} sample does not match an example`);
    });
    question.testCases.forEach(testCase => {
      assert.strictEqual(
        normalize(`${referenceOutput(question.id, testCase.stdin)}\n`),
        normalize(testCase.expectedOutput),
        `${question.id}: ${testCase.description}`
      );
    });
  }
  console.log('PASS every compiled problem test case agrees with its independent reference evaluator');

  const noComplete = await registry.fetchQuestions({
    language: 'python', level: 'beginner', topic: 'arrays', requireComplete: true
  });
  assert.ok(noComplete.questions.every(question => question.source !== 'Codeforces'));
  console.log('PASS metadata-only Codeforces records are excluded from complete-question requests');
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});

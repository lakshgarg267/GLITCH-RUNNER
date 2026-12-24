const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const context = { window: {}, Map, Set, Date, Math, AbortController };
vm.createContext(context);
[
  'providerRegistry.js',
  'codeforcesProvider.js',
  'curatedCodingBank.js',
  'codingQuestionExpansion.js'
].forEach(file => {
  vm.runInContext(fs.readFileSync(path.join(root, 'js', 'learning', file), 'utf8'), context);
});

const languages = ['javascript', 'python', 'c', 'java', 'cpp', 'csharp', 'go', 'ruby', 'swift'];
const levels = ['beginner', 'foundation', 'intermediate', 'advanced', 'expert'];
const bank = context.window.CURATED_CODING_BANK;
const expansion = context.window.PHASE3D_CODING_BANK;
const registry = context.window.CodePracticeProviders;

function normalize(output) {
  return String(output).replace(/\r\n/g, '\n').trimEnd();
}

function referenceOutput(id, input) {
  const tokens = input.trim().split(/\s+/).filter(Boolean);
  const numbers = tokens.map(Number);
  switch (id) {
    case 'gr-odd-reading-count-v1':
      return numbers.slice(1).filter(value => Math.abs(value % 2) === 1).length;
    case 'gr-reverse-pulse-v1':
      return input.trim().split('').reverse().join('');
    case 'gr-coldest-station-v1':
      return Math.min(...numbers.slice(1));
    case 'gr-digit-checksum-v1':
      return input.trim().split('').reduce((sum, digit) => sum + Number(digit), 0);
    case 'gr-calibration-gcd-v1': {
      let left = numbers[0];
      let right = numbers[1];
      while (right) [left, right] = [right, left % right];
      return left;
    }
    case 'gr-cyclic-array-shift-v1': {
      const count = numbers[0];
      const shift = numbers[1] % count;
      const values = numbers.slice(2, 2 + count);
      return values.slice(count - shift).concat(values.slice(0, count - shift)).join(' ');
    }
    case 'gr-count-target-words-v1': {
      const count = Number(tokens[0]);
      const target = tokens[1];
      return tokens.slice(2, 2 + count).filter(word => word === target).length;
    }
    case 'gr-missing-beacon-number-v1': {
      const count = numbers[0];
      return count * (count + 1) / 2 - numbers.slice(1).reduce((sum, value) => sum + value, 0);
    }
    case 'gr-merge-ordered-streams-v1': {
      const leftCount = numbers[0];
      const rightCount = numbers[1];
      return numbers.slice(2, 2 + leftCount + rightCount).sort((a, b) => a - b).join(' ');
    }
    case 'gr-longest-distinct-streak-v1': {
      const text = input.trim();
      const lastSeen = new Map();
      let start = 0;
      let longest = 0;
      for (let index = 0; index < text.length; index++) {
        if (lastSeen.has(text[index])) start = Math.max(start, lastSeen.get(text[index]) + 1);
        lastSeen.set(text[index], index);
        longest = Math.max(longest, index - start + 1);
      }
      return longest;
    }
    case 'gr-grid-island-count-v1': {
      const rows = numbers[0];
      const columns = numbers[1];
      const grid = tokens.slice(2, 2 + rows).map(row => row.split('').map(Number));
      const visited = Array.from({ length: rows }, () => Array(columns).fill(false));
      let islands = 0;
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          if (!grid[row][column] || visited[row][column]) continue;
          islands++;
          const queue = [[row, column]];
          visited[row][column] = true;
          for (let index = 0; index < queue.length; index++) {
            const [r, c] = queue[index];
            for (const [nextRow, nextColumn] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
              if (nextRow >= 0 && nextRow < rows && nextColumn >= 0 && nextColumn < columns &&
                grid[nextRow][nextColumn] && !visited[nextRow][nextColumn]) {
                visited[nextRow][nextColumn] = true;
                queue.push([nextRow, nextColumn]);
              }
            }
          }
        }
      }
      return islands;
    }
    case 'gr-minimum-coin-pack-v1': {
      const amount = numbers[0];
      const count = numbers[1];
      const coins = numbers.slice(2, 2 + count);
      const best = Array(amount + 1).fill(Infinity);
      best[0] = 0;
      for (let value = 1; value <= amount; value++) {
        for (const coin of coins) {
          if (coin <= value) best[value] = Math.min(best[value], best[value - coin] + 1);
        }
      }
      return Number.isFinite(best[amount]) ? best[amount] : -1;
    }
    case 'gr-weighted-relay-route-v1': {
      const count = numbers[0];
      const edges = numbers[1];
      const graph = Array.from({ length: count }, () => []);
      let cursor = 2;
      for (let edge = 0; edge < edges; edge++) {
        const from = numbers[cursor++] - 1;
        const to = numbers[cursor++] - 1;
        const cost = numbers[cursor++];
        graph[from].push([to, cost]);
        graph[to].push([from, cost]);
      }
      const distance = Array(count).fill(Infinity);
      const visited = Array(count).fill(false);
      distance[0] = 0;
      for (let step = 0; step < count; step++) {
        let current = -1;
        for (let node = 0; node < count; node++) {
          if (!visited[node] && (current < 0 || distance[node] < distance[current])) current = node;
        }
        if (current < 0 || !Number.isFinite(distance[current])) break;
        visited[current] = true;
        for (const [next, cost] of graph[current]) {
          distance[next] = Math.min(distance[next], distance[current] + cost);
        }
      }
      return Number.isFinite(distance[count - 1]) ? distance[count - 1] : -1;
    }
    case 'gr-merge-maintenance-windows-v1': {
      const count = numbers[0];
      const intervals = [];
      for (let index = 0; index < count; index++) intervals.push([numbers[1 + index * 2], numbers[2 + index * 2]]);
      intervals.sort((a, b) => a[0] - b[0]);
      const merged = [];
      for (const interval of intervals) {
        const last = merged[merged.length - 1];
        if (last && interval[0] <= last[1]) last[1] = Math.max(last[1], interval[1]);
        else merged.push(interval.slice());
      }
      return `${merged.length}\n${merged.map(pair => pair.join(' ')).join('\n')}`;
    }
    case 'gr-course-dependency-order-v1': {
      const count = numbers[0];
      const edgeCount = numbers[1];
      const edges = Array.from({ length: count }, () => []);
      const indegree = Array(count).fill(0);
      for (let index = 0; index < edgeCount; index++) {
        const from = numbers[2 + index * 2] - 1;
        const to = numbers[3 + index * 2] - 1;
        edges[from].push(to);
        indegree[to]++;
      }
      const ready = [];
      indegree.forEach((value, node) => { if (!value) ready.push(node); });
      ready.sort((a, b) => a - b);
      const order = [];
      while (ready.length) {
        const node = ready.shift();
        order.push(node + 1);
        for (const next of edges[node]) {
          if (--indegree[next] === 0) {
            ready.push(next);
            ready.sort((a, b) => a - b);
          }
        }
      }
      return order.length === count ? order.join(' ') : -1;
    }
    case 'gr-top-frequency-codes-v1': {
      const count = numbers[0];
      const limit = numbers[1];
      const frequencies = new Map();
      numbers.slice(2, 2 + count).forEach(value => frequencies.set(value, (frequencies.get(value) || 0) + 1));
      return Array.from(frequencies.entries())
        .sort((a, b) => b[1] - a[1] || a[0] - b[0])
        .slice(0, limit).map(([value]) => value).join(' ');
    }
    case 'gr-fenwick-signal-ledger-v1': {
      const count = numbers[0];
      const commands = Number(tokens[1]);
      const values = numbers.slice(2, 2 + count);
      const output = [];
      let cursor = 2 + count;
      for (let index = 0; index < commands; index++) {
        if (tokens[cursor] === 'add') {
          const position = Number(tokens[cursor + 1]) - 1;
          values[position] += Number(tokens[cursor + 2]);
          cursor += 3;
        } else {
          const left = Number(tokens[cursor + 1]) - 1;
          const right = Number(tokens[cursor + 2]);
          output.push(values.slice(left, right).reduce((sum, value) => sum + value, 0));
          cursor += 3;
        }
      }
      return output.join('\n');
    }
    case 'gr-longest-increasing-signal-v1': {
      const count = numbers[0];
      const values = numbers.slice(1, count + 1);
      const best = Array(count).fill(1);
      for (let right = 0; right < count; right++) {
        for (let left = 0; left < right; left++) {
          if (values[left] < values[right]) best[right] = Math.max(best[right], best[left] + 1);
        }
      }
      return Math.max(...best);
    }
    case 'gr-capacity-bay-knapsack-v1': {
      const count = numbers[0];
      const capacity = numbers[1];
      const best = Array(capacity + 1).fill(0);
      for (let index = 0; index < count; index++) {
        const weight = numbers[2 + index * 2];
        const value = numbers[3 + index * 2];
        for (let room = capacity; room >= weight; room--) {
          best[room] = Math.max(best[room], best[room - weight] + value);
        }
      }
      return Math.max(...best);
    }
    case 'gr-palindrome-substring-count-v1': {
      const text = input.trim();
      let count = 0;
      for (let center = 0; center < text.length; center++) {
        for (const offset of [0, 1]) {
          let left = center;
          let right = center + offset;
          while (left >= 0 && right < text.length && text[left] === text[right]) {
            count++;
            left--;
            right++;
          }
        }
      }
      return count;
    }
    case 'gr-two-sensor-pair-v1': {
      const count = numbers[0];
      const target = numbers[1];
      const values = numbers.slice(2, 2 + count);
      let left = 0;
      let right = values.length - 1;
      while (left < right) {
        const sum = values[left] + values[right];
        if (sum === target) return 'YES';
        if (sum < target) left++;
        else right--;
      }
      return 'NO';
    }
    case 'gr-active-bit-count-v1':
      return BigInt(input.trim()).toString(2).split('1').length - 1;
    case 'gr-bracket-airlock-v1': {
      const closing = { ')': '(', ']': '[', '}': '{' };
      const stack = [];
      for (const bracket of input.trim()) {
        if (closing[bracket]) {
          if (stack.pop() !== closing[bracket]) return 'NO';
        } else stack.push(bracket);
      }
      return stack.length ? 'NO' : 'YES';
    }
    case 'gr-queue-dispatch-v1': {
      const lines = input.trim().split(/\r?\n/).slice(1);
      const queue = [];
      let head = 0;
      const output = [];
      for (const line of lines) {
        const [command, value] = line.split(/\s+/);
        if (command === 'push') queue.push(value);
        else output.push(head < queue.length ? queue[head++] : 'EMPTY');
      }
      return output.join('\n');
    }
    case 'gr-linked-relay-cycle-v1': {
      const count = numbers[0];
      const next = numbers.slice(1, count + 1);
      const visited = new Set();
      let node = 1;
      while (node !== 0 && !visited.has(node)) {
        visited.add(node);
        node = next[node - 1];
      }
      return node === 0 ? 'NO' : 'YES';
    }
    case 'gr-rooted-tree-height-v1': {
      const count = numbers[0];
      const graph = Array.from({ length: count }, () => []);
      for (let index = 1; index < numbers.length; index += 2) {
        const left = numbers[index] - 1;
        const right = numbers[index + 1] - 1;
        graph[left].push(right);
        graph[right].push(left);
      }
      const depths = Array(count).fill(-1);
      depths[0] = 0;
      const queue = [0];
      for (let index = 0; index < queue.length; index++) {
        const node = queue[index];
        for (const next of graph[node]) {
          if (depths[next] !== -1) continue;
          depths[next] = depths[node] + 1;
          queue.push(next);
        }
      }
      return Math.max(...depths);
    }
    case 'gr-compatible-shifts-v1': {
      const count = numbers[0];
      const intervals = [];
      for (let index = 0; index < count; index++) {
        intervals.push([numbers[1 + index * 2], numbers[2 + index * 2]]);
      }
      intervals.sort((left, right) => left[1] - right[1] || left[0] - right[0]);
      let selected = 0;
      let finish = -Infinity;
      for (const [start, end] of intervals) {
        if (start >= finish) {
          selected++;
          finish = end;
        }
      }
      return selected;
    }
    case 'gr-target-sum-subsets-v1': {
      const count = numbers[0];
      const target = numbers[1];
      const values = numbers.slice(2, count + 2);
      let combinations = 0;
      function countSubsets(index, remaining) {
        if (remaining === 0) combinations++;
        if (index === values.length || remaining <= 0) return;
        countSubsets(index + 1, remaining);
        countSubsets(index + 1, remaining - values[index]);
      }
      countSubsets(0, target);
      return combinations;
    }
    case 'gr-window-maximum-v1': {
      const count = numbers[0];
      const width = numbers[1];
      const values = numbers.slice(2, count + 2);
      return values.slice(0, count - width + 1)
        .map((_, index) => Math.max(...values.slice(index, index + width))).join(' ');
    }
    case 'gr-first-repeat-code-v1': {
      const count = numbers[0];
      const seen = new Set();
      for (const value of numbers.slice(1, count + 1)) {
        if (seen.has(value)) return value;
        seen.add(value);
      }
      return 'NONE';
    }
    default:
      throw new Error(`Missing independent reference for ${id}`);
  }
}

async function run() {
  assert.strictEqual(expansion.length, 30);
  assert.strictEqual(bank.length, 46);
  assert.strictEqual(new Set(bank.map(question => question.id)).size, bank.length);
  assert.ok(bank.every(question => question.statement && question.inputFormat &&
    question.outputFormat && question.constraints.length && question.examples.length &&
    question.testCases.length && question.license));
  console.log('PASS expansion adds 30 distinct, complete questions; total bank has 46 unique IDs');

  for (const language of languages) {
    for (const level of levels) {
      const topics = new Set(bank
        .filter(question => question.difficulty === level && question.languageTopics[language])
        .flatMap(question => question.languageTopics[language]));
      const questions = new Map();
      for (const topic of topics) {
        const result = await registry.fetchQuestions({ language, level, topic, requireComplete: true });
        result.questions.forEach(question => questions.set(question.id, question));
      }
      assert.ok(questions.size >= 6, `${language}/${level} has fewer than six complete choices`);
      assert.ok(Array.from(questions.values()).every(question =>
        question.language === language && question.difficulty === level && question.starterCode.trim()
      ));
    }
  }
  console.log('PASS all nine Judge0 languages have at least six complete questions at every difficulty');

  const ids = new Set();
  for (const question of expansion) {
    assert.ok(!ids.has(question.id), `Duplicate expanded ID: ${question.id}`);
    ids.add(question.id);
    const language = 'javascript';
    const mapped = question.languageTopics[language];
    assert.ok(mapped && mapped.length, `${question.id} lacks a language topic mapping`);
    const response = await registry.fetchQuestions({
      language, level: question.difficulty, topic: mapped[0], requireComplete: true
    });
    const resolved = response.questions.find(candidate => candidate.id === question.id);
    assert.ok(resolved, `${question.id} not available through the provider registry`);
    const samples = resolved.testCases.filter(testCase => testCase.visibility === 'sample');
    assert.ok(samples.length > 0, `${question.id} has no visible sample tests`);
    for (const testCase of resolved.testCases) {
      assert.strictEqual(
        normalize(`${referenceOutput(question.id, testCase.stdin)}\n`),
        normalize(testCase.expectedOutput),
        `${question.id}: ${testCase.description}`
      );
    }
    for (const example of resolved.examples) {
      assert.ok(samples.some(testCase => testCase.stdin === example.input &&
        normalize(testCase.expectedOutput) === normalize(example.output)),
      `${question.id}: example is not covered by a sample test`);
    }
  }
  console.log('PASS all 90 expanded test cases match independent reference evaluators and examples');
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});

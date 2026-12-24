const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { performance } = require('perf_hooks');

const root = path.join(__dirname, '..');
const context = { window: {}, performance, console };
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root, 'js', 'codingQuestions.js'), 'utf8'), context);

const bank = context.window.CODING_QUESTION_BANK;
const languages = context.window.CODING_ARENA_LANGUAGES;
const freeLanguages = languages.filter(language => !language.premium);
const premiumLanguages = languages.filter(language => language.premium);
const ids = new Set();
const addedProblemSuffixes = [
  'distinct-value-count', 'reverse-word-order', 'first-duplicate-index', 'rotate-array-right',
  'merge-sorted-arrays', 'longest-unique-substring', 'count-islands',
  'longest-increasing-subsequence', 'minimum-jumps-to-end', 'count-grid-paths'
];
const requiredDifficulties = ['Beginner', 'Foundation', 'Intermediate', 'Advanced', 'Expert'].sort();

assert.strictEqual(bank.length, 127, 'The finite library contains 127 complete question entries.');
assert.strictEqual(premiumLanguages.length, 5, 'The five premium language cards remain present.');
assert.strictEqual(JSON.stringify(premiumLanguages.map(language => language.id).sort()), JSON.stringify(['cpp', 'csharp', 'go', 'ruby', 'swift']));
const difficultyCounts = Object.fromEntries(requiredDifficulties.map(difficulty => [
  difficulty,
  bank.filter(question => question.difficulty === difficulty).length
]));
assert.strictEqual(JSON.stringify(difficultyCounts), JSON.stringify({
  Advanced: 30, Beginner: 17, Expert: 25, Foundation: 30, Intermediate: 25
}));

freeLanguages.forEach(language => {
  const problems = bank.filter(question => question.language === language.id);
  assert.strictEqual(problems.length, language.id === 'html' ? 7 : 30,
    `${language.label} should have a complete language-specific collection.`);
  assert.strictEqual(JSON.stringify([...new Set(problems.map(question => question.difficulty))].sort()), JSON.stringify(requiredDifficulties));
  problems.forEach(question => {
    assert(!ids.has(question.id), `Duplicate problem id: ${question.id}`);
    ids.add(question.id);
    ['title', 'statement', 'inputFormat', 'outputFormat', 'explanation', 'starterCode', 'attribution'].forEach(field => {
      assert(typeof question[field] === 'string' && question[field].trim(), `${question.id} is missing ${field}.`);
    });
    assert(question.constraints.length >= 2, `${question.id} should provide constraints.`);
    assert(question.examples.length >= 2, `${question.id} should provide at least two examples.`);
    assert(question.testCases.length >= 2, `${question.id} should provide at least two public tests.`);
    assert(question.testCases.every(test => !test.hidden), 'Client-side tests must not be presented as hidden.');
  });
});

assert.strictEqual(bank.filter(question => premiumLanguages.some(language => question.language === language.id)).length, 0,
  'No premium question payload may be present in the arena question bank.');
const starterPatterns = {
  javascript: /^function solution/,
  python: /^def solution/,
  c: /solution\s*\(/,
  java: /class Solution/
};
freeLanguages.filter(language => language.id !== 'html').forEach(language => {
  addedProblemSuffixes.forEach(suffix => {
    const question = bank.find(item => item.id === `${language.id}-${suffix}`);
    assert(question, `Missing ${language.label} version of ${suffix}.`);
    assert(starterPatterns[language.id].test(question.starterCode),
      `${question.id} should have a starter matching its selected language.`);
  });
});
const html = bank.filter(question => question.language === 'html');
assert.strictEqual(html.length, 7, 'HTML should have seven language-specific questions.');
assert(html.every(question => !/array|graph|tree|hash map|dynamic programming/i.test(question.topic)),
  'HTML questions should not be assigned unrelated DSA topics.');
assert(html.some(question => question.topic === 'HTML Validation'), 'The HTML library should cover validation.');
assert(html.some(question => question.topic === 'Accessibility'), 'The HTML library should cover accessibility.');
assert(html.some(question => question.topic === 'Links and Navigation'), 'The HTML library should cover navigation.');
const coveredTopics = new Set(bank.map(question => question.topic));
['Arrays', 'Hash Maps', 'Two Pointers', 'Sliding Window', 'Stacks', 'Sorting and Hash Sets', 'Binary Search',
  'Recursion and Dynamic Programming', 'Graphs, BFS and DFS', 'Bit Manipulation', 'Mathematics',
  'Greedy Algorithms', 'Queues', 'Dynamic Programming', 'Recursion and Backtracking', 'Linked Lists',
  'Binary Search Trees', 'Trees and BFS'].forEach(topic => assert(coveredTopics.has(topic), `Missing coding topic: ${topic}`));
['Object-Oriented Programming', 'Language Fundamentals', 'Hash Sets'].forEach(topic => assert(coveredTopics.has(topic), `Missing coding topic: ${topic}`));

vm.runInContext(fs.readFileSync(path.join(root, 'js', 'editor', 'testRunner.js'), 'utf8'), context);
const solutions = {
  'count-positive': 'function solution(nums) { return nums.filter(value => value > 0).length; }',
  'two-sum': 'function solution(nums, target) { const seen = new Map(); for (let i = 0; i < nums.length; i++) { const need = target - nums[i]; if (seen.has(need)) return [seen.get(need), i]; seen.set(nums[i], i); } return []; }',
  'reverse-vowels': 'function solution(text) { const chars = text.split(""); const vowels = "aeiouAEIOU"; let left = 0, right = chars.length - 1; while (left < right) { while (left < right && !vowels.includes(chars[left])) left++; while (left < right && !vowels.includes(chars[right])) right--; [chars[left], chars[right]] = [chars[right], chars[left]]; left++; right--; } return chars.join(""); }',
  'window-sum': 'function solution(nums, k) { let sum = 0; for (let i = 0; i < k; i++) sum += nums[i]; let best = sum; for (let i = k; i < nums.length; i++) { sum += nums[i] - nums[i-k]; best = Math.max(best, sum); } return best; }',
  'balanced-brackets': 'function solution(text) { const stack = []; const pairs = { ")": "(", "]": "[", "}": "{" }; for (const char of text) { if (char === "(" || char === "[" || char === "{") stack.push(char); else if (stack.pop() !== pairs[char]) return false; } return stack.length === 0; }',
  'sorted-distinct': 'function solution(nums) { return [...new Set(nums)].sort((a, b) => a - b); }',
  'binary-search': 'function solution(nums, target) { let left = 0, right = nums.length; while (left < right) { const mid = left + Math.floor((right - left) / 2); if (nums[mid] < target) left = mid + 1; else right = mid; } return left < nums.length && nums[left] === target ? left : -1; }',
  fibonacci: 'function solution(n) { let previous = 0, current = 1; for (let i = 0; i < n; i++) [previous, current] = [current, previous + current]; return previous; }',
  'graph-path': 'function solution(nodeCount, edges, start, target) { if (start === target) return true; const graph = Array.from({ length: nodeCount }, () => []); for (const [a, b] of edges) { graph[a].push(b); graph[b].push(a); } const visited = new Set([start]), queue = [start]; for (let i = 0; i < queue.length; i++) for (const next of graph[queue[i]]) { if (next === target) return true; if (!visited.has(next)) { visited.add(next); queue.push(next); } } return false; }',
  'single-number': 'function solution(nums) { return nums.reduce((result, value) => result ^ value, 0); }',
  'prime-check': 'function solution(n) { if (n < 2) return false; for (let divisor = 2; divisor * divisor <= n; divisor++) if (n % divisor === 0) return false; return true; }',
  'minimum-coins': 'function solution(amount) { let count = 0; for (const coin of [25, 10, 5, 1]) { count += Math.floor(amount / coin); amount %= coin; } return count; }',
  'queue-processor': 'function solution(operations) { const queue = []; let front = 0; const output = []; for (const [code, value] of operations) { if (code === 0) queue.push(value); else if (code === 1) output.push(queue[front++]); else output.push(queue[front]); } return output; }',
  'maximum-subarray': 'function solution(nums) { let ending = nums[0], best = nums[0]; for (let i = 1; i < nums.length; i++) { ending = Math.max(nums[i], ending + nums[i]); best = Math.max(best, ending); } return best; }',
  'subset-count': 'function solution(nums, target) { function count(index, sum) { if (index === nums.length) return sum === target ? 1 : 0; return count(index + 1, sum) + count(index + 1, sum + nums[index]); } return count(0, 0); }',
  'linked-list-traversal': 'function solution(values, next, head) { const output = []; for (let node = head; node !== -1; node = next[node]) output.push(values[node]); return output; }',
  'bst-search': 'function solution(values, left, right, root, target) { for (let node = root; node !== -1;) { if (values[node] === target) return true; node = target < values[node] ? left[node] : right[node]; } return false; }',
  'tree-depth': 'function solution(values, left, right, root) { if (root === -1) return 0; let maxDepth = 0; const queue = [[root, 1]]; for (let i = 0; i < queue.length; i++) { const [node, depth] = queue[i]; maxDepth = Math.max(maxDepth, depth); if (left[node] !== -1) queue.push([left[node], depth + 1]); if (right[node] !== -1) queue.push([right[node], depth + 1]); } return maxDepth; }',
  'stateful-counter': 'class Counter { constructor() { this.value = 0; } increment() { this.value++; } decrement() { this.value--; } reset() { this.value = 0; } } function solution(operations) { const counter = new Counter(), output = []; for (const operation of operations) { if (operation === "increment") counter.increment(); else if (operation === "decrement") counter.decrement(); else if (operation === "reset") counter.reset(); else if (operation === "read") output.push(counter.value); } return output; }',
  'normalize-name': 'function solution(name) { return name.trim().toLowerCase().replace(/\\s+/g, "-"); }',
  'distinct-value-count': 'function solution(nums) { return new Set(nums).size; }',
  'reverse-word-order': 'function solution(text) { return text.trim().split(/\\s+/).filter(Boolean).reverse().join(" "); }',
  'first-duplicate-index': 'function solution(nums) { const seen = new Set(); for (let i = 0; i < nums.length; i++) { if (seen.has(nums[i])) return i; seen.add(nums[i]); } return -1; }',
  'rotate-array-right': 'function solution(nums, k) { if (!nums.length) return []; const shift = k % nums.length; return nums.slice(nums.length - shift).concat(nums.slice(0, nums.length - shift)); }',
  'merge-sorted-arrays': 'function solution(a, b) { const result = []; let i = 0, j = 0; while (i < a.length && j < b.length) result.push(a[i] <= b[j] ? a[i++] : b[j++]); return result.concat(a.slice(i), b.slice(j)); }',
  'longest-unique-substring': 'function solution(text) { const last = new Map(); let left = 0, best = 0; for (let right = 0; right < text.length; right++) { const char = text[right]; if (last.has(char)) left = Math.max(left, last.get(char) + 1); last.set(char, right); best = Math.max(best, right - left + 1); } return best; }',
  'count-islands': 'function solution(grid) { if (!grid.length) return 0; const rows = grid.length, cols = grid[0].length, seen = new Set(); let count = 0; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const key = r + "," + c; if (grid[r][c] !== "1" || seen.has(key)) continue; count++; const queue = [[r, c]]; seen.add(key); for (let i = 0; i < queue.length; i++) { const [x, y] = queue[i]; for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = x + dx, ny = y + dy, next = nx + "," + ny; if (nx >= 0 && nx < rows && ny >= 0 && ny < cols && grid[nx][ny] === "1" && !seen.has(next)) { seen.add(next); queue.push([nx, ny]); } } } } return count; }',
  'longest-increasing-subsequence': 'function solution(nums) { const tails = []; for (const value of nums) { let left = 0, right = tails.length; while (left < right) { const mid = left + Math.floor((right - left) / 2); if (tails[mid] < value) left = mid + 1; else right = mid; } tails[left] = value; } return tails.length; }',
  'minimum-jumps-to-end': 'function solution(nums) { if (nums.length <= 1) return 0; let farthest = 0, boundary = 0, jumps = 0; for (let i = 0; i < nums.length - 1; i++) { if (i > farthest) return -1; farthest = Math.max(farthest, i + nums[i]); if (i === boundary) { if (farthest === boundary) return -1; jumps++; boundary = farthest; if (boundary >= nums.length - 1) return jumps; } } return -1; }',
  'count-grid-paths': 'function solution(blocked) { const rows = blocked.length, cols = blocked[0].length, paths = Array(cols).fill(0); paths[0] = blocked[0][0] ? 0 : 1; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { if (blocked[r][c]) paths[c] = 0; else if (c > 0) paths[c] += paths[c - 1]; } return paths[cols - 1]; }'
};

const javascriptProblems = bank.filter(question => question.language === 'javascript');
javascriptProblems.forEach(question => {
  const suffix = question.id.slice('javascript-'.length);
  const outcome = context.window.TestCaseRunner.runTestsSync(solutions[suffix], question.testCases, 'solution');
  assert.strictEqual(outcome.allPassed, true, `Reference solution failed tests for ${question.id}.`);
});

vm.runInContext(fs.readFileSync(path.join(root, 'js', 'codingArena.js'), 'utf8'), context);
vm.runInContext('window.CodingArenaClass = CodingArena;', context);
const arena = Object.create(context.window.CodingArenaClass.prototype);
assert.strictEqual(arena.isLanguageAccessible('javascript'), true);
assert.strictEqual(arena.isLanguageAccessible('cpp'), false);
assert.strictEqual(JSON.stringify(arena.getAccessibleQuestions('cpp')), '[]');
assert.strictEqual(arena.getAccessibleQuestions('javascript').length, 30);

console.log('Coding arena checks passed: 127 complete entries, 30 per algorithmic free language and 7 HTML challenges, all five difficulties, premium bank omission, HTML topic relevance, and JavaScript reference cases.');

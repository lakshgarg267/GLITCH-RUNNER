/**
 * Original GLITCH-RUNNER coding practice questions.
 * The shipped library contains free-language questions only; premium previews
 * are language labels and never include problem or starter-code payloads.
 */
(function () {
  const languages = {
    javascript: {
      label: 'JavaScript',
      starter: [
`function solution(nums) {
  // Return how many numbers are greater than zero.
}`,
        `function solution(nums, target) {
  // Return the indices of the first pair that adds to target.
}`,
        `function solution(text) {
  // Return text with only its vowels reversed.
}`,
        `function solution(nums, k) {
  // Return the maximum sum of k consecutive values.
}`,
        `function solution(text) {
  // Return true when brackets are balanced.
        }`,
                `function solution(nums) {
          // Return the ascending array of distinct values.
        }`,
                `function solution(nums, target) {
          // Return the first index of target in a sorted array, or -1.
        }`,
                `function solution(n) {
          // Return the nth Fibonacci number, with F(0)=0 and F(1)=1.
        }`,
                `function solution(nodeCount, edges, start, target) {
          // Return whether an undirected path connects start to target.
}`,
        `function solution(nums) {
  // Find the value that appears once when every other value appears twice.
}`,
        `function solution(n) {
  // Return true when n is prime.
}`,
        `function solution(amount) {
  // Return the fewest coins using denominations 25, 10, 5, and 1.
}`,
        `function solution(operations) {
  // Apply queue operations and return each dequeued or peeked value.
}`,
        `function solution(nums) {
  // Return the maximum sum of a non-empty contiguous subarray.
}`,
        `function solution(nums, target) {
  // Return how many subsets of nums sum to target.
}`,
        `function solution(values, next, head) {
  // Return node values in linked-list traversal order.
}`,
        `function solution(values, left, right, root, target) {
  // Return whether target exists in this binary search tree.
}`,
        `function solution(values, left, right, root) {
  // Return the maximum depth of this binary tree.
}`,
        `class Counter {
  constructor() { this.value = 0; }
  increment() { this.value += 1; }
  decrement() { this.value -= 1; }
  reset() { this.value = 0; }
}
function solution(operations) {
  // Return the value for each read operation.
}`,
        `function solution(name) {
  // Trim, lowercase, and replace each whitespace run with one hyphen.
}`
      ]
    },
    python: {
      label: 'Python',
      starter: [
        `def solution(nums):
    # Return how many numbers are greater than zero.
    return 0`,
        `def solution(nums, target):
    # Return the indices of the first pair that adds to target.
    pass`,
        `def solution(text):
    # Return text with only its vowels reversed.
    pass`,
        `def solution(nums, k):
    # Return the maximum sum of k consecutive values.
    pass`,
        `def solution(text):
    # Return True when brackets are balanced.
    pass`,
        `def solution(nums):
    # Return the ascending list of distinct values.
    pass`,
        `def solution(nums, target):
    # Return the first index of target in a sorted list, or -1.
    pass`,
        `def solution(n):
    # Return the nth Fibonacci number, with F(0)=0 and F(1)=1.
    pass`,
        `from collections import deque

def solution(nodeCount, edges, start, target):
    # Return whether an undirected path connects start to target.
    return False`,
        `def solution(nums):
    # Find the value that appears once when every other value appears twice.
    return 0`,
        `def solution(n):
    # Return True when n is prime.
    return False`,
        `def solution(amount):
    # Return the fewest coins using denominations 25, 10, 5, and 1.
    return 0`,
        `from collections import deque

def solution(operations):
    # Apply queue operations and return each dequeued or peeked value.
    return []`,
        `def solution(nums):
    # Return the maximum sum of a non-empty contiguous subarray.
    return 0`,
        `def solution(nums, target):
    # Return how many subsets of nums sum to target.
    return 0`,
        `def solution(values, next_nodes, head):
    # Return node values in linked-list traversal order.
    return []`,
        `def solution(values, left, right, root, target):
    # Return whether target exists in this binary search tree.
    return False`,
        `def solution(values, left, right, root):
    # Return the maximum depth of this binary tree.
    return 0`,
        `class Counter:
    def __init__(self):
        self.value = 0
    def increment(self):
        self.value += 1
    def decrement(self):
        self.value -= 1
    def reset(self):
        self.value = 0

def solution(operations):
    # Return the value for each read operation.
    return []`,
        `def solution(name):
    # Trim, lowercase, and replace each whitespace run with one hyphen.
    return name`
      ]
    },
    c: {
      label: 'C',
      starter: [
        `int solution(const int* nums, int numsSize) {
    // Return how many numbers are greater than zero.
    return 0;
}`,
        `#include <stdlib.h>

int* solution(const int* nums, int numsSize, int target, int* returnSize) {
    // Return a malloc-allocated pair of indices; set *returnSize to 2.
    *returnSize = 0;
    return NULL;
}`,
        `#include <stdlib.h>
#include <string.h>

char* solution(const char* text) {
    // Return a newly allocated string with only its vowels reversed.
    return NULL;
}`,
        `long long solution(const int* nums, int numsSize, int k) {
    // Return the maximum sum of k consecutive values.
    return 0;
}`,
        `int solution(const char* text) {
    // Return 1 when brackets are balanced, otherwise 0.
    return 0;
}`,
        `#include <stdlib.h>

int* solution(const int* nums, int numsSize, int* returnSize) {
    // Return a malloc-allocated ascending array of distinct values.
    *returnSize = 0;
    return NULL;
}`,
        `int solution(const int* nums, int numsSize, int target) {
    // Return the first index of target in a sorted array, or -1.
    return -1;
}`,
        `long long solution(int n) {
    // Return the nth Fibonacci number, with F(0)=0 and F(1)=1.
    return 0;
}`,
        `int solution(int nodeCount, const int* edges, int edgeCount, int start, int target) {
    // edges stores edgeCount pairs as consecutive [u, v] integers.
    // Return 1 if an undirected path connects start to target, else 0.
    return 0;
}`,
        `int solution(const int* nums, int numsSize) {
    // Find the value that appears once when every other value appears twice.
    return 0;
}`,
        `int solution(int n) {
    // Return 1 when n is prime, otherwise 0.
    return 0;
}`,
        `int solution(int amount) {
    // Return the fewest coins using denominations 25, 10, 5, and 1.
    return 0;
}`,
        `#include <stdlib.h>

int* solution(const int* operations, int operationCount, int* outputSize) {
    // operations stores [code, value] pairs: 0 enqueue, 1 dequeue, 2 peek.
    // Return a malloc-allocated array of dequeued/peeked values.
    *outputSize = 0;
    return NULL;
}`,
        `long long solution(const int* nums, int numsSize) {
    // Return the maximum sum of a non-empty contiguous subarray.
    return 0;
}`,
        `long long solution(const int* nums, int numsSize, int target) {
    // Return how many subsets of nums sum to target.
    return 0;
}`,
        `#include <stdlib.h>

int* solution(const int* values, const int* next, int nodeCount, int head, int* outputSize) {
    // Return a malloc-allocated array of node values in traversal order.
    *outputSize = 0;
    return NULL;
}`,
        `int solution(const int* values, const int* left, const int* right, int nodeCount, int root, int target) {
    // Return 1 when target exists in the binary search tree.
    return 0;
}`,
        `int solution(const int* values, const int* left, const int* right, int nodeCount, int root) {
    // Return the maximum depth of the binary tree.
    return 0;
}`,
        `#include <stdlib.h>

typedef struct { int value; } Counter;
int* solution(const char* const* operations, int operationCount, int* outputSize) {
    // Operation names: increment, decrement, reset, and read.
    // Return a malloc-allocated array containing values for read operations.
    *outputSize = 0;
    return NULL;
}`,
        `#include <stdlib.h>
#include <string.h>

char* solution(const char* name) {
    // Return a new lowercase, trimmed string with whitespace runs replaced by '-'.
    return NULL;
}`
      ]
    },
    java: {
      label: 'Java',
      starter: [
        `class Solution {
    public int solution(int[] nums) {
        // Return how many numbers are greater than zero.
        return 0;
    }
}`,
        `class Solution {
    public int[] solution(int[] nums, int target) {
        // Return the indices of the first pair that adds to target.
        return new int[0];
    }
}`,
        `class Solution {
    public String solution(String text) {
        // Return text with only its vowels reversed.
        return text;
    }
}`,
        `class Solution {
    public long solution(int[] nums, int k) {
        // Return the maximum sum of k consecutive values.
        return 0;
    }
}`,
        `class Solution {
    public boolean solution(String text) {
        // Return true when brackets are balanced.
        return false;
    }
}`,
        `import java.util.*;

class Solution {
    public int[] solution(int[] nums) {
        // Return the ascending array of distinct values.
        return new int[0];
    }
}`,
        `class Solution {
    public int solution(int[] nums, int target) {
        // Return the first index of target in a sorted array, or -1.
        return -1;
    }
}`,
        `class Solution {
    public long solution(int n) {
        // Return the nth Fibonacci number, with F(0)=0 and F(1)=1.
        return 0;
    }
}`,
        `import java.util.*;

class Solution {
    public boolean solution(int nodeCount, int[][] edges, int start, int target) {
        // Return whether an undirected path connects start to target.
        return false;
    }
}`,
        `class Solution {
    public int solution(int[] nums) {
        // Find the value that appears once when every other value appears twice.
        return 0;
    }
}`,
        `class Solution {
    public boolean solution(int n) {
        // Return true when n is prime.
        return false;
    }
}`,
        `class Solution {
    public int solution(int amount) {
        // Return the fewest coins using denominations 25, 10, 5, and 1.
        return 0;
    }
}`,
        `import java.util.*;

class Solution {
    public int[] solution(int[][] operations) {
        // Apply queue operations and return dequeued/peeked values.
        return new int[0];
    }
}`,
        `class Solution {
    public long solution(int[] nums) {
        // Return the maximum sum of a non-empty contiguous subarray.
        return 0;
    }
}`,
        `class Solution {
    public long solution(int[] nums, int target) {
        // Return how many subsets of nums sum to target.
        return 0;
    }
}`,
        `class Solution {
    public int[] solution(int[] values, int[] next, int head) {
        // Return node values in linked-list traversal order.
        return new int[0];
    }
}`,
        `class Solution {
    public boolean solution(int[] values, int[] left, int[] right, int root, int target) {
        // Return whether target exists in this binary search tree.
        return false;
    }
}`,
        `class Solution {
    public int solution(int[] values, int[] left, int[] right, int root) {
        // Return the maximum depth of this binary tree.
        return 0;
    }
}`,
        `import java.util.*;

class Solution {
    static class Counter {
        int value = 0;
        void increment() { value++; }
        void decrement() { value--; }
        void reset() { value = 0; }
    }
    public int[] solution(String[] operations) {
        // Return the value for each read operation.
        return new int[0];
    }
}`,
        `import java.util.Locale;

class Solution {
    public String solution(String name) {
        // Trim, lowercase, and replace each whitespace run with one hyphen.
        return name;
    }
}`
      ]
    }
  };

  const sharedProblems = [
    {
      suffix: 'count-positive',
      title: 'Count Positive Values',
      difficulty: 'Beginner',
      topic: 'Arrays',
      statement: 'Given an integer array, return the number of elements strictly greater than zero. Zero is not positive.',
      inputFormat: 'An integer array nums.',
      outputFormat: 'The count of positive values as an integer.',
      constraints: ['0 <= nums.length <= 100,000', '-1,000,000 <= nums[i] <= 1,000,000'],
      examples: [
        { input: 'nums = [-2, 0, 5, 3]', output: '2', explanation: 'Only 5 and 3 are greater than zero.' },
        { input: 'nums = [-4, -1, 0]', output: '0', explanation: 'Negative numbers and zero are not positive.' }
      ],
      tests: [
        { input: [[-2, 0, 5, 3]], expected: 2, description: 'Mixed values' },
        { input: [[-4, -1, 0]], expected: 0, description: 'No positive values' },
        { input: [[]], expected: 0, description: 'Empty array' }
      ],
      explanation: 'Scan the array once and increment a counter only when an element is greater than zero.',
      inputDetails: 'One integer array, nums.',
      outputDetails: 'Return a non-negative integer count.',
      difficultyTopic: 'Array fundamentals'
    },
    {
      suffix: 'two-sum',
      title: 'First Matching Pair',
      difficulty: 'Foundation',
      topic: 'Hash Maps',
      statement: 'Given an integer array and a target, return the indices of the first pair of distinct elements whose values sum to the target. Return the pair in increasing index order. Exactly one answer exists.',
      inputFormat: 'An integer array nums and an integer target.',
      outputFormat: 'Two zero-based indices [i, j], where i < j.',
      constraints: ['2 <= nums.length <= 100,000', '-1,000,000,000 <= nums[i], target <= 1,000,000,000', 'Exactly one valid pair exists.'],
      examples: [
        { input: 'nums = [4, 3, 8, 2], target = 5', output: '[1, 3]', explanation: 'nums[1] + nums[3] is 3 + 2, which equals 5.' },
        { input: 'nums = [-2, 7, 11, 4], target = 9', output: '[0, 2]', explanation: '-2 + 11 is 9, so the returned pair is [0, 2].' }
      ],
      tests: [
        { input: [[4, 3, 8, 2], 5], expected: [1, 3], description: 'Pair is not at the beginning' },
        { input: [[-2, 7, 11, 4], 9], expected: [0, 2], description: 'Negative value' },
        { input: [[6, 6], 12], expected: [0, 1], description: 'Equal values at distinct indices' }
      ],
      explanation: 'Store values already visited in a hash map. For each value, look for target minus that value before recording its index; this finds a pair in linear expected time.',
      inputDetails: 'The two arguments are nums, then target.',
      outputDetails: 'Return a two-element array/list of integer indices.',
      difficultyTopic: 'Arrays and hash maps'
    },
    {
      suffix: 'reverse-vowels',
      title: 'Reverse the Vowels',
      difficulty: 'Intermediate',
      topic: 'Two Pointers',
      statement: 'Return a copy of the input string with its vowels reversed in place. Vowels are a, e, i, o, u in either case. Every non-vowel character must remain at its original index.',
      inputFormat: 'A string text containing printable ASCII characters.',
      outputFormat: 'The transformed string.',
      constraints: ['0 <= text.length <= 100,000', 'The input may contain uppercase and lowercase letters.'],
      examples: [
        { input: '"glitch"', output: '"glitch"', explanation: 'There is one vowel, so the string stays the same.' },
        { input: '"Code"', output: '"Cedo"', explanation: 'The vowels o and e swap positions; consonants remain unchanged.' }
      ],
      tests: [
        { input: ['hello'], expected: 'holle', description: 'Two vowels' },
        { input: ['aA'], expected: 'Aa', description: 'Vowel case is preserved by position' },
        { input: ['rhythm'], expected: 'rhythm', description: 'No vowels' }
      ],
      explanation: 'Use two pointers that move inward until each points at a vowel, then swap those characters. This uses linear time and constant extra space apart from the output string.',
      inputDetails: 'One string, text.',
      outputDetails: 'Return the transformed string.',
      difficultyTopic: 'Strings and two pointers'
    },
    {
      suffix: 'window-sum',
      title: 'Maximum Fixed-Window Sum',
      difficulty: 'Advanced',
      topic: 'Sliding Window',
      statement: 'Given an integer array nums and a positive integer k, return the largest sum among all contiguous subarrays of exactly k elements.',
      inputFormat: 'An integer array nums and an integer k.',
      outputFormat: 'The maximum sum as an integer (use a wide integer type if required).',
      constraints: ['1 <= k <= nums.length <= 200,000', '-1,000,000 <= nums[i] <= 1,000,000'],
      examples: [
        { input: 'nums = [2, -1, 5, 1, 3], k = 3', output: '9', explanation: 'The window [5, 1, 3] has the largest sum: 9.' },
        { input: 'nums = [-4, -2, -7], k = 2', output: '-6', explanation: 'The window [-4, -2] sums to -6, greater than the other window.' }
      ],
      tests: [
        { input: [[2, -1, 5, 1, 3], 3], expected: 9, description: 'Maximum window is at the end' },
        { input: [[-4, -2, -7], 2], expected: -6, description: 'All values are negative' },
        { input: [[5], 1], expected: 5, description: 'Window spans entire array' }
      ],
      explanation: 'Sum the first k elements once. Slide the window one position at a time by adding the entering value and subtracting the leaving value, keeping the best sum.',
      inputDetails: 'The two arguments are nums, then k.',
      outputDetails: 'Return the maximum fixed-size window sum.',
      difficultyTopic: 'Arrays and sliding window'
    },
    {
      suffix: 'balanced-brackets',
      title: 'Balanced Bracket Sequence',
      difficulty: 'Expert',
      topic: 'Stacks',
      statement: 'Given a string containing only (, ), [, ], {, and }, decide whether every opening bracket is closed by the same type of bracket in the correct order. The empty string is balanced.',
      inputFormat: 'A bracket string text.',
      outputFormat: 'A boolean: true if balanced, false otherwise.',
      constraints: ['0 <= text.length <= 100,000', 'text contains only bracket characters.'],
      examples: [
        { input: '"{[()]}"', output: 'true', explanation: 'Each bracket closes the most recent unmatched opening bracket.' },
        { input: '"([)]"', output: 'false', explanation: 'The closing bracket order does not match the opening bracket order.' }
      ],
      tests: [
        { input: ['{[()]}'], expected: true, description: 'Nested bracket types' },
        { input: ['([)]'], expected: false, description: 'Incorrect nesting' },
        { input: [''], expected: true, description: 'Empty sequence' }
      ],
      explanation: 'Push opening brackets onto a stack. For each closing bracket, require the stack top to be its matching opener. The sequence is balanced only if the stack is empty at the end.',
      inputDetails: 'One string, text.',
      outputDetails: 'Return a boolean.',
      difficultyTopic: 'Strings and stacks'
    },
    {
      suffix: 'sorted-distinct',
      title: 'Sorted Distinct Values',
      difficulty: 'Foundation',
      topic: 'Sorting and Hash Sets',
      statement: 'Return a new array containing each distinct value from nums exactly once, sorted in ascending numeric order.',
      inputFormat: 'An integer array nums.',
      outputFormat: 'The ascending array of unique integers.',
      constraints: ['0 <= nums.length <= 100,000', '-1,000,000 <= nums[i] <= 1,000,000'],
      examples: [
        { input: 'nums = [4, 1, 4, 2]', output: '[1, 2, 4]', explanation: 'Duplicates are removed before returning the values in ascending order.' },
        { input: 'nums = [-2, -2, 0]', output: '[-2, 0]', explanation: 'Negative values and zero are sorted numerically and appear once.' }
      ],
      tests: [
        { input: [[4, 1, 4, 2]], expected: [1, 2, 4], description: 'Duplicates in mixed order' },
        { input: [[-2, -2, 0]], expected: [-2, 0], description: 'Negative values' },
        { input: [[]], expected: [], description: 'Empty array' }
      ],
      explanation: 'A set can remove duplicates, then a numeric sort orders the remaining values. Expected time is O(n log n).',
      inputDetails: 'One integer array, nums.',
      outputDetails: 'Return a new ascending array/list of distinct values.',
      difficultyTopic: 'Sorting and hash sets'
    },
    {
      suffix: 'binary-search',
      title: 'First Occurrence Search',
      difficulty: 'Intermediate',
      topic: 'Binary Search',
      statement: 'Given a non-decreasing integer array and a target, return the index of its first occurrence. Return -1 when the target is absent.',
      inputFormat: 'A sorted integer array nums and integer target.',
      outputFormat: 'The first matching zero-based index, or -1.',
      constraints: ['0 <= nums.length <= 200,000', 'nums is sorted in non-decreasing order.'],
      examples: [
        { input: 'nums = [1, 2, 2, 2, 8], target = 2', output: '1', explanation: 'The first of the three occurrences is at index 1.' },
        { input: 'nums = [1, 3, 7], target = 4', output: '-1', explanation: 'The target does not occur in the array.' }
      ],
      tests: [
        { input: [[1, 2, 2, 2, 8], 2], expected: 1, description: 'Repeated target' },
        { input: [[1, 3, 7], 4], expected: -1, description: 'Target is absent' },
        { input: [[], 0], expected: -1, description: 'Empty array' }
      ],
      explanation: 'Use a binary search that continues left after finding a match. The lower-bound position identifies the first occurrence in O(log n) time.',
      inputDetails: 'The two arguments are sorted nums, then target.',
      outputDetails: 'Return the first index or -1.',
      difficultyTopic: 'Ordered arrays and binary search'
    },
    {
      suffix: 'fibonacci',
      title: 'Fibonacci Signal',
      difficulty: 'Advanced',
      topic: 'Recursion and Dynamic Programming',
      statement: 'Return the nth Fibonacci number using F(0)=0, F(1)=1, and F(n)=F(n-1)+F(n-2) for n >= 2. Your solution must avoid recomputing the same subproblems exponentially.',
      inputFormat: 'A non-negative integer n.',
      outputFormat: 'The nth Fibonacci number.',
      constraints: ['0 <= n <= 78', 'The result fits in a signed 64-bit integer.'],
      examples: [
        { input: 'n = 0', output: '0', explanation: 'The base case defines F(0) as 0.' },
        { input: 'n = 7', output: '13', explanation: 'The sequence through index 7 is 0, 1, 1, 2, 3, 5, 8, 13.' }
      ],
      tests: [
        { input: [0], expected: 0, description: 'First base case' },
        { input: [1], expected: 1, description: 'Second base case' },
        { input: [7], expected: 13, description: 'Small recurrence' },
        { input: [40], expected: 102334155, description: 'Larger dynamic-programming case' }
      ],
      explanation: 'Track the two most recent values and advance once per index. This bottom-up dynamic program uses O(n) time and O(1) extra space.',
      inputDetails: 'One non-negative integer, n.',
      outputDetails: 'Return a 64-bit integer value.',
      difficultyTopic: 'Recurrence and dynamic programming'
    },
    {
      suffix: 'graph-path',
      title: 'Find a Route Through the Network',
      difficulty: 'Expert',
      topic: 'Graphs, BFS and DFS',
      statement: 'Given an undirected graph with node labels from 0 to nodeCount-1, determine whether any path connects start to target. The input may contain disconnected components and repeated edges.',
      inputFormat: 'nodeCount, a list of [u, v] edges, start, and target.',
      outputFormat: 'A boolean indicating whether a path exists.',
      constraints: ['1 <= nodeCount <= 100,000', '0 <= edges.length <= 200,000', '0 <= start, target < nodeCount'],
      examples: [
        { input: 'nodeCount = 4, edges = [[0,1],[1,2]], start = 0, target = 2', output: 'true', explanation: 'The path 0 → 1 → 2 connects the requested nodes.' },
        { input: 'nodeCount = 4, edges = [[0,1],[2,3]], start = 0, target = 3', output: 'false', explanation: 'The endpoints are in different connected components.' }
      ],
      tests: [
        { input: [4, [[0, 1], [1, 2]], 0, 2], expected: true, description: 'Path spans multiple edges' },
        { input: [4, [[0, 1], [2, 3]], 0, 3], expected: false, description: 'Disconnected components' },
        { input: [1, [], 0, 0], expected: true, description: 'Same start and target' }
      ],
      explanation: 'Build adjacency lists and visit reachable neighbors using breadth-first search or depth-first search. A visited set prevents revisiting cycles; time is O(V+E).',
      inputDetails: 'The arguments are nodeCount, edges, start, and target. C receives edges as a flat array of integer pairs.',
      outputDetails: 'Return true/false (or the language equivalent).',
      difficultyTopic: 'Graph traversal'
    },
    {
      suffix: 'single-number',
      title: 'Find the Unpaired Signal',
      difficulty: 'Foundation',
      topic: 'Bit Manipulation',
      statement: 'An integer array contains one value exactly once and every other value exactly twice. Return the unpaired value using constant extra space and linear time.',
      inputFormat: 'An integer array nums.',
      outputFormat: 'The integer that occurs once.',
      constraints: ['1 <= nums.length <= 100,001', 'Exactly one value occurs once; all others occur twice.'],
      examples: [
        { input: 'nums = [5, 3, 5]', output: '3', explanation: 'The two 5 values cancel; 3 remains.' },
        { input: 'nums = [-8, 4, 4]', output: '-8', explanation: 'The repeated 4 values cancel.' }
      ],
      tests: [
        { input: [[5, 3, 5]], expected: 3, description: 'Unpaired middle value' },
        { input: [[-8, 4, 4]], expected: -8, description: 'Negative unpaired value' }
      ],
      explanation: 'XOR is associative, x XOR x is zero, and x XOR zero is x. XOR every array element to leave the unique value.',
      inputDetails: 'One integer array, nums.',
      outputDetails: 'Return the unique integer.',
      difficultyTopic: 'XOR and bit manipulation'
    },
    {
      suffix: 'prime-check',
      title: 'Prime Number Beacon',
      difficulty: 'Intermediate',
      topic: 'Mathematics',
      statement: 'Return whether the non-negative integer n is prime. A prime is an integer greater than 1 with no positive divisors other than 1 and itself.',
      inputFormat: 'A non-negative integer n.',
      outputFormat: 'A boolean indicating primality.',
      constraints: ['0 <= n <= 2,000,000,000', 'n is an integer.'],
      examples: [
        { input: 'n = 2', output: 'true', explanation: '2 has no positive divisors other than 1 and 2.' },
        { input: 'n = 21', output: 'false', explanation: '21 is divisible by 3 and 7.' }
      ],
      tests: [
        { input: [2], expected: true, description: 'Smallest prime' },
        { input: [1], expected: false, description: 'One is not prime' },
        { input: [97], expected: true, description: 'Larger prime' },
        { input: [21], expected: false, description: 'Composite number' }
      ],
      explanation: 'Handle values below 2 first, then test divisors only through the square root of n. If no divisor is found, n is prime.',
      inputDetails: 'One non-negative integer, n.',
      outputDetails: 'Return true or false.',
      difficultyTopic: 'Divisibility and square roots'
    },
    {
      suffix: 'minimum-coins',
      title: 'Minimum Arcade Tokens',
      difficulty: 'Advanced',
      topic: 'Greedy Algorithms',
      statement: 'An arcade accepts unlimited tokens worth 25, 10, 5, and 1 credits. Return the fewest tokens needed to make the exact non-negative amount. For this denomination set, taking the largest available value first is optimal.',
      inputFormat: 'A non-negative integer amount.',
      outputFormat: 'The minimum token count.',
      constraints: ['0 <= amount <= 1,000,000,000', 'amount is an integer.'],
      examples: [
        { input: 'amount = 41', output: '4', explanation: '25 + 10 + 5 + 1 uses four tokens.' },
        { input: 'amount = 30', output: '2', explanation: '25 + 5 uses two tokens.' }
      ],
      tests: [
        { input: [41], expected: 4, description: 'Several denominations' },
        { input: [30], expected: 2, description: 'Two tokens' },
        { input: [0], expected: 0, description: 'Zero amount' }
      ],
      explanation: 'Repeatedly take as many 25-credit tokens as possible, then 10, 5, and 1. The specified canonical denominations make this greedy choice optimal.',
      inputDetails: 'One non-negative integer amount.',
      outputDetails: 'Return the minimum number of tokens.',
      difficultyTopic: 'Greedy denomination selection'
    },
    {
      suffix: 'queue-processor',
      title: 'Queue Command Console',
      difficulty: 'Expert',
      topic: 'Queues',
      statement: 'Process a sequence of queue commands and return the values produced by dequeue and peek commands, in command order. Each command is a pair [code, value]: 0 enqueues value, 1 dequeues, and 2 peeks. Dequeue and peek commands are guaranteed to have a non-empty queue.',
      inputFormat: 'An array of [code, value] command pairs. C receives the pairs in one flat integer array.',
      outputFormat: 'An array of integers returned by dequeue and peek operations.',
      constraints: ['1 <= operations.length <= 100,000', 'Every dequeue or peek is valid.', '-1,000,000 <= value <= 1,000,000'],
      examples: [
        { input: '[[0,4],[0,6],[1,0],[2,0]]', output: '[4, 6]', explanation: 'Dequeue returns 4; peek then observes 6 without removing it.' },
        { input: '[[0,9],[2,0],[1,0]]', output: '[9, 9]', explanation: 'Peek returns 9 and the later dequeue removes that same front value.' }
      ],
      tests: [
        { input: [[[0, 4], [0, 6], [1, 0], [2, 0]]], expected: [4, 6], description: 'Dequeue then peek' },
        { input: [[[0, 9], [2, 0], [1, 0]]], expected: [9, 9], description: 'Peek leaves the item queued' }
      ],
      explanation: 'Maintain a FIFO queue. Enqueue at the back; dequeue and peek read the front, but only dequeue advances it.',
      inputDetails: 'One array of operation pairs. Codes are 0 enqueue, 1 dequeue, and 2 peek.',
      outputDetails: 'Return the observed values in operation order.',
      difficultyTopic: 'FIFO queue operations'
    },
    {
      suffix: 'maximum-subarray',
      title: 'Maximum Signal Segment',
      difficulty: 'Advanced',
      topic: 'Dynamic Programming',
      statement: 'Given a non-empty integer array, return the largest sum of any non-empty contiguous subarray.',
      inputFormat: 'A non-empty integer array nums.',
      outputFormat: 'The maximum contiguous subarray sum.',
      constraints: ['1 <= nums.length <= 200,000', '-1,000,000 <= nums[i] <= 1,000,000'],
      examples: [
        { input: 'nums = [-2, 4, -1, 3, -5]', output: '6', explanation: 'The subarray [4, -1, 3] sums to 6.' },
        { input: 'nums = [-7, -2, -5]', output: '-2', explanation: 'The best non-empty subarray contains only -2.' }
      ],
      tests: [
        { input: [[-2, 4, -1, 3, -5]], expected: 6, description: 'Best segment is in the middle' },
        { input: [[-7, -2, -5]], expected: -2, description: 'All values are negative' },
        { input: [[3, 2, -8, 5]], expected: 5, description: 'Single-element optimum' }
      ],
      explanation: 'At each value, compare starting a new segment with extending the previous best-ending segment. Track the largest ending sum and the global maximum in O(n) time.',
      inputDetails: 'One non-empty integer array, nums.',
      outputDetails: 'Return a wide integer sum.',
      difficultyTopic: 'Kadane dynamic programming'
    },
    {
      suffix: 'subset-count',
      title: 'Target-Sum Subsets',
      difficulty: 'Expert',
      topic: 'Recursion and Backtracking',
      statement: 'Return the number of subsets of nums whose elements sum to target. Each array position may be included or excluded independently; the empty subset is included when its sum matches target.',
      inputFormat: 'An integer array nums and integer target.',
      outputFormat: 'The number of matching subsets.',
      constraints: ['0 <= nums.length <= 24', '-100 <= nums[i], target <= 100'],
      examples: [
        { input: 'nums = [1, 2, 3], target = 3', output: '2', explanation: 'The subsets [3] and [1, 2] both sum to 3.' },
        { input: 'nums = [2, 2], target = 2', output: '2', explanation: 'Either array position can form a matching one-element subset.' }
      ],
      tests: [
        { input: [[1, 2, 3], 3], expected: 2, description: 'Single and multiple element subsets' },
        { input: [[2, 2], 2], expected: 2, description: 'Equal values at distinct positions' },
        { input: [[], 0], expected: 1, description: 'Empty subset' }
      ],
      explanation: 'At each index, branch into including or excluding that value, then count successful leaves. This direct backtracking approach is exponential, which is why the input size is capped.',
      inputDetails: 'The two arguments are nums, then target.',
      outputDetails: 'Return the count of matching subsets.',
      difficultyTopic: 'Subset search and backtracking'
    },
    {
      suffix: 'linked-list-traversal',
      title: 'Traverse the Pointer Chain',
      difficulty: 'Foundation',
      topic: 'Linked Lists',
      statement: 'A singly linked list is represented by parallel arrays: values[i] stores node i’s value and next[i] stores the index of its next node, or -1. Starting at head, return values in traversal order. An empty list has head -1.',
      inputFormat: 'values, next-index array, and head node index. C receives nodeCount explicitly.',
      outputFormat: 'An array of values in linked-list order.',
      constraints: ['0 <= values.length <= 100,000', 'The list is acyclic and every next index is valid or -1.'],
      examples: [
        { input: 'values = [7, 2, 9], next = [1, 2, -1], head = 0', output: '[7, 2, 9]', explanation: 'Follow node 0 to 1 to 2, then stop at -1.' },
        { input: 'values = [4, 8], next = [-1, 0], head = 1', output: '[8, 4]', explanation: 'The head is node 1, which points to node 0.' }
      ],
      tests: [
        { input: [[7, 2, 9], [1, 2, -1], 0], expected: [7, 2, 9], description: 'Forward pointer chain' },
        { input: [[4, 8], [-1, 0], 1], expected: [8, 4], description: 'Head is not index zero' },
        { input: [[], [], -1], expected: [], description: 'Empty list' }
      ],
      explanation: 'Start at head and follow each next index until -1, appending each node value once. The traversal takes O(n) time.',
      inputDetails: 'The arguments are values, next, and head; C also receives nodeCount.',
      outputDetails: 'Return a new array/list of traversed node values.',
      difficultyTopic: 'Singly linked-list traversal'
    },
    {
      suffix: 'bst-search',
      title: 'Search the Ordered Tree',
      difficulty: 'Intermediate',
      topic: 'Binary Search Trees',
      statement: 'A binary search tree is represented by values and parallel left/right child-index arrays. From root, return whether target exists. Values are unique, and -1 denotes a missing child.',
      inputFormat: 'values, left child indices, right child indices, root index, and target. C also receives nodeCount.',
      outputFormat: 'A boolean indicating whether target exists in the tree.',
      constraints: ['0 <= values.length <= 100,000', 'The tree is a valid BST with unique node values.', 'An empty tree has root -1.'],
      examples: [
        { input: 'values = [4, 2, 7, 1, 3], root = 0, target = 3', output: 'true', explanation: 'Compare at 4, move left to 2, then right to 3.' },
        { input: 'values = [4, 2, 7], root = 0, target = 6', output: 'false', explanation: 'The search reaches a missing child without finding 6.' }
      ],
      tests: [
        { input: [[4, 2, 7, 1, 3], [1, 3, -1, -1, -1], [2, 4, -1, -1, -1], 0, 3], expected: true, description: 'Value in left subtree' },
        { input: [[4, 2, 7], [1, -1, -1], [2, -1, -1], 0, 6], expected: false, description: 'Value absent' },
        { input: [[], [], [], -1, 4], expected: false, description: 'Empty tree' }
      ],
      explanation: 'At each node, compare target with the node value and follow only the corresponding left or right child. A balanced tree needs O(log n) time; the worst case is O(n).',
      inputDetails: 'The arguments are values, left, right, root, and target; C also receives nodeCount.',
      outputDetails: 'Return true or false.',
      difficultyTopic: 'BST traversal'
    },
    {
      suffix: 'tree-depth',
      title: 'Measure the Tree Depth',
      difficulty: 'Advanced',
      topic: 'Trees and BFS',
      statement: 'A binary tree is represented by values and parallel left/right child-index arrays, where -1 means no child. Return its maximum depth, defined as the number of nodes on the longest root-to-leaf path. An empty tree has depth zero.',
      inputFormat: 'values, left child indices, right child indices, and root index. C also receives nodeCount.',
      outputFormat: 'The maximum depth as an integer.',
      constraints: ['0 <= values.length <= 100,000', 'The input is a valid acyclic binary tree.', 'An empty tree has root -1.'],
      examples: [
        { input: 'values = [1, 2, 3, 4], left = [1, 3, -1, -1], right = [2, -1, -1, -1], root = 0', output: '3', explanation: 'The longest path is 1 → 2 → 4 and contains three nodes.' },
        { input: 'values = [8], left = [-1], right = [-1], root = 0', output: '1', explanation: 'A single-node tree has depth one.' }
      ],
      tests: [
        { input: [[1, 2, 3, 4], [1, 3, -1, -1], [2, -1, -1, -1], 0], expected: 3, description: 'Uneven tree' },
        { input: [[8], [-1], [-1], 0], expected: 1, description: 'Single node' },
        { input: [[], [], [], -1], expected: 0, description: 'Empty tree' }
      ],
      explanation: 'Use depth-first recursion or breadth-first levels. Each child depth is its parent depth plus one; return the larger subtree depth plus one.',
      inputDetails: 'The arguments are values, left, right, and root; C also receives nodeCount.',
      outputDetails: 'Return a non-negative depth.',
      difficultyTopic: 'Binary tree traversal'
    },
    {
      suffix: 'stateful-counter',
      title: 'Design a Stateful Counter',
      difficulty: 'Foundation',
      topic: 'Object-Oriented Programming',
      statement: 'Implement a Counter abstraction with increment, decrement, and reset operations. Starting from zero, process the operation list and return the counter value for each read operation. Use a small type or object to keep the state and operations together.',
      inputFormat: 'An array of operation names: increment, decrement, reset, and read.',
      outputFormat: 'An array containing the values observed by read operations.',
      constraints: ['0 <= operations.length <= 100,000', 'Every operation name is one of the four listed values.'],
      examples: [
        { input: '["increment","increment","read","decrement","read"]', output: '[2, 1]', explanation: 'The two reads observe values 2 and then 1.' },
        { input: '["decrement","read","reset","read"]', output: '[-1, 0]', explanation: 'The counter reaches -1, then reset returns it to zero.' }
      ],
      tests: [
        { input: [['increment', 'increment', 'read', 'decrement', 'read']], expected: [2, 1], description: 'State changes and reads' },
        { input: [['decrement', 'read', 'reset', 'read']], expected: [-1, 0], description: 'Reset clears the state' }
      ],
      explanation: 'Encapsulate the integer state and expose methods for each operation. The processing loop applies each command once, so time is O(n).',
      inputDetails: 'One array of operation names.',
      outputDetails: 'Return an array of values for read operations only.',
      difficultyTopic: 'Classes, state, and encapsulation'
    },
    {
      suffix: 'normalize-name',
      title: 'Normalize a Handle',
      difficulty: 'Beginner',
      topic: 'Language Fundamentals',
      statement: 'Normalize an ASCII display name by trimming leading and trailing whitespace, converting letters to lowercase, and replacing each internal run of whitespace with one hyphen. Preserve punctuation and underscores.',
      inputFormat: 'A string name containing ASCII letters, punctuation, and whitespace.',
      outputFormat: 'The normalized handle as a string.',
      constraints: ['0 <= name.length <= 1,000', 'The input contains printable ASCII and whitespace characters.'],
      examples: [
        { input: '"  Byte Garden  "', output: '"byte-garden"', explanation: 'Trim both ends, lowercase, and replace the internal space with a hyphen.' },
        { input: '"GLITCH_runner"', output: '"glitch_runner"', explanation: 'Lowercase letters; preserve the underscore.' }
      ],
      tests: [
        { input: ['  Byte Garden  '], expected: 'byte-garden', description: 'Trim and collapse whitespace' },
        { input: ['GLITCH_runner'], expected: 'glitch_runner', description: 'Preserve punctuation' },
        { input: [''], expected: '', description: 'Empty string' }
      ],
      explanation: 'Trim the ends, normalize case using a locale-independent lowercase operation, then replace each whitespace sequence with one hyphen.',
      inputDetails: 'One string, name.',
      outputDetails: 'Return the normalized string.',
      difficultyTopic: 'String handling fundamentals'
    }
  ];

  const questions = [];
  Object.keys(languages).forEach((language) => {
    sharedProblems.forEach((problem, index) => {
      questions.push({
        id: `${language}-${problem.suffix}`,
        language,
        languageLabel: languages[language].label,
        difficulty: problem.difficulty,
        topic: problem.topic,
        title: problem.title,
        statement: problem.statement,
        inputFormat: problem.inputFormat,
        outputFormat: problem.outputFormat,
        constraints: problem.constraints.slice(),
        examples: problem.examples.map(example => ({ ...example })),
        explanation: problem.explanation,
        starterCode: languages[language].starter[index],
        entryFunction: 'solution',
        testCases: problem.tests.map(test => ({ ...test })),
        attribution: 'Original problem written for GLITCH-RUNNER. No external statement or test data reused.'
      });
    });
  });

  const expandedProblems = [
    {
      suffix: 'distinct-value-count',
      title: 'Count Distinct Readings',
      difficulty: 'Beginner',
      topic: 'Hash Sets',
      statement: 'Given an integer array, return the number of distinct values it contains.',
      inputFormat: 'An integer array nums.',
      outputFormat: 'The number of distinct values as an integer.',
      constraints: ['0 <= nums.length <= 100,000', '-1,000,000 <= nums[i] <= 1,000,000'],
      examples: [
        { input: 'nums = [4, 2, 4, 3, 2]', output: '3', explanation: 'The distinct values are 4, 2, and 3.' },
        { input: 'nums = []', output: '0', explanation: 'An empty array contains no distinct values.' }
      ],
      tests: [
        { input: [[4, 2, 4, 3, 2]], expected: 3, description: 'Repeated values' },
        { input: [[]], expected: 0, description: 'Empty array' },
        { input: [[-1, 0, 1]], expected: 3, description: 'All values distinct' }
      ],
      explanation: 'Insert each value into a set and return the set size. A hash set gives expected O(n) time and O(n) extra space.',
      starters: {
        javascript: 'function solution(nums) {\n  // Return the number of distinct values.\n}',
        python: 'def solution(nums):\n    # Return the number of distinct values.\n    return 0',
        c: 'int solution(const int* nums, int numsSize) {\n    // Return the number of distinct values.\n    return 0;\n}',
        java: 'import java.util.*;\n\nclass Solution {\n    public int solution(int[] nums) {\n        // Return the number of distinct values.\n        return 0;\n    }\n}'
      }
    },
    {
      suffix: 'reverse-word-order',
      title: 'Reverse Word Order',
      difficulty: 'Beginner',
      topic: 'Strings',
      statement: 'Return the words in a string in reverse order, separated by one space. Ignore leading, trailing, and repeated whitespace.',
      inputFormat: 'A string text containing zero or more words separated by whitespace.',
      outputFormat: 'The words in reverse order, joined by single spaces.',
      constraints: ['0 <= text.length <= 100,000', 'Words contain printable non-whitespace ASCII characters.'],
      examples: [
        { input: '"  byte   garden  "', output: '"garden byte"', explanation: 'The two words swap order and repeated spaces collapse.' },
        { input: '"one"', output: '"one"', explanation: 'A single word remains unchanged.' }
      ],
      tests: [
        { input: ['  byte   garden  '], expected: 'garden byte', description: 'Leading and repeated whitespace' },
        { input: ['one'], expected: 'one', description: 'Single word' },
        { input: ['   '], expected: '', description: 'Whitespace only' }
      ],
      explanation: 'Split the input into non-empty words, reverse that sequence, and join it with one space. The scan and output construction are O(n).',
      starters: {
        javascript: 'function solution(text) {\n  // Return the words in reverse order, joined by one space.\n}',
        python: 'def solution(text):\n    # Return the words in reverse order, joined by one space.\n    return ""',
        c: '#include <stdlib.h>\n\nchar* solution(const char* text) {\n    // Return a newly allocated reversed word sequence.\n    return NULL;\n}',
        java: 'class Solution {\n    public String solution(String text) {\n        // Return the words in reverse order, joined by one space.\n        return "";\n    }\n}'
      }
    },
    {
      suffix: 'first-duplicate-index',
      title: 'First Duplicate Position',
      difficulty: 'Foundation',
      topic: 'Hash Sets',
      statement: 'Return the index of the earliest array position whose value has appeared at an earlier index. If no value repeats, return -1.',
      inputFormat: 'An integer array nums.',
      outputFormat: 'The smallest repeated-value index, or -1 if all values are distinct.',
      constraints: ['0 <= nums.length <= 100,000', '-1,000,000,000 <= nums[i] <= 1,000,000,000'],
      examples: [
        { input: 'nums = [4, 2, 4, 3, 2]', output: '2', explanation: 'The value at index 2 is the first one seen before.' },
        { input: 'nums = [1, 2, 3]', output: '-1', explanation: 'No value appears more than once.' }
      ],
      tests: [
        { input: [[4, 2, 4, 3, 2]], expected: 2, description: 'Earliest repeated position' },
        { input: [[1, 2, 3]], expected: -1, description: 'No duplicate' },
        { input: [[7, 7]], expected: 1, description: 'Adjacent duplicate' }
      ],
      explanation: 'Scan left to right and record values in a set. The first insertion that finds an existing value is the required index.',
      starters: {
        javascript: 'function solution(nums) {\n  // Return the first index whose value has appeared earlier, or -1.\n}',
        python: 'def solution(nums):\n    # Return the first repeated-value index, or -1.\n    return -1',
        c: 'int solution(const int* nums, int numsSize) {\n    // Return the first repeated-value index, or -1.\n    return -1;\n}',
        java: 'class Solution {\n    public int solution(int[] nums) {\n        // Return the first repeated-value index, or -1.\n        return -1;\n    }\n}'
      }
    },
    {
      suffix: 'rotate-array-right',
      title: 'Rotate an Array Right',
      difficulty: 'Foundation',
      topic: 'Arrays',
      statement: 'Return a copy of nums rotated k positions to the right. If k is larger than the array length, wrap around; an empty array remains empty.',
      inputFormat: 'An integer array nums and a non-negative integer k.',
      outputFormat: 'A new array containing nums after the right rotation.',
      constraints: ['0 <= nums.length <= 100,000', '0 <= k <= 1,000,000,000'],
      examples: [
        { input: 'nums = [1, 2, 3, 4, 5], k = 2', output: '[4, 5, 1, 2, 3]', explanation: 'The final two values move to the front.' },
        { input: 'nums = [7, 8, 9], k = 0', output: '[7, 8, 9]', explanation: 'A rotation by zero leaves the order unchanged.' }
      ],
      tests: [
        { input: [[1, 2, 3, 4, 5], 2], expected: [4, 5, 1, 2, 3], description: 'Several positions' },
        { input: [[1, 2, 3], 0], expected: [1, 2, 3], description: 'Zero rotation' },
        { input: [[], 9], expected: [], description: 'Empty array' },
        { input: [[1, 2, 3], 8], expected: [2, 3, 1], description: 'Rotation wraps around' }
      ],
      explanation: 'Reduce k modulo the array length, then map each value to its rotated destination. Build a new array so the input is unchanged.',
      starters: {
        javascript: 'function solution(nums, k) {\n  // Return a new array rotated k positions to the right.\n}',
        python: 'def solution(nums, k):\n    # Return a new array rotated k positions to the right.\n    return []',
        c: '#include <stdlib.h>\n\nint* solution(const int* nums, int numsSize, int k, int* returnSize) {\n    // Return a malloc-allocated rotated array and set *returnSize.\n    *returnSize = numsSize;\n    return NULL;\n}',
        java: 'class Solution {\n    public int[] solution(int[] nums, int k) {\n        // Return a new array rotated k positions to the right.\n        return new int[0];\n    }\n}'
      }
    },
    {
      suffix: 'merge-sorted-arrays',
      title: 'Merge Two Sorted Arrays',
      difficulty: 'Intermediate',
      topic: 'Two Pointers',
      statement: 'Given two arrays sorted in non-decreasing order, return all their values in one sorted array. Keep duplicate values.',
      inputFormat: 'Two integer arrays a and b, each sorted in non-decreasing order.',
      outputFormat: 'A new sorted array containing every value from a and b.',
      constraints: ['0 <= a.length + b.length <= 200,000', '-1,000,000 <= a[i], b[i] <= 1,000,000'],
      examples: [
        { input: 'a = [1, 4, 7], b = [2, 4, 8]', output: '[1, 2, 4, 4, 7, 8]', explanation: 'Each smallest remaining value is appended in order.' },
        { input: 'a = [], b = [-2, 5]', output: '[-2, 5]', explanation: 'The non-empty array is already the merged result.' }
      ],
      tests: [
        { input: [[1, 4, 7], [2, 4, 8]], expected: [1, 2, 4, 4, 7, 8], description: 'Interleaved values and duplicate' },
        { input: [[], [-2, 5]], expected: [-2, 5], description: 'One empty array' },
        { input: [[1, 3], []], expected: [1, 3], description: 'Second array empty' }
      ],
      explanation: 'Keep one pointer in each input and repeatedly append the smaller pointed value. Append the remaining suffix after either array ends; time is O(a.length + b.length).',
      starters: {
        javascript: 'function solution(a, b) {\n  // Return all values merged in non-decreasing order.\n}',
        python: 'def solution(a, b):\n    # Return all values merged in non-decreasing order.\n    return []',
        c: '#include <stdlib.h>\n\nint* solution(const int* a, int aSize, const int* b, int bSize, int* returnSize) {\n    // Return a malloc-allocated merged array and set *returnSize.\n    *returnSize = aSize + bSize;\n    return NULL;\n}',
        java: 'class Solution {\n    public int[] solution(int[] a, int[] b) {\n        // Return all values merged in non-decreasing order.\n        return new int[0];\n    }\n}'
      }
    },
    {
      suffix: 'longest-unique-substring',
      title: 'Longest Unique Substring',
      difficulty: 'Intermediate',
      topic: 'Sliding Window',
      statement: 'Return the length of the longest contiguous substring containing no repeated characters. The input uses ASCII characters.',
      inputFormat: 'A string text.',
      outputFormat: 'The length of the longest substring with all distinct characters.',
      constraints: ['0 <= text.length <= 200,000', 'text contains ASCII characters.'],
      examples: [
        { input: '"abcabcbb"', output: '3', explanation: 'The substring abc has three distinct characters.' },
        { input: '"bbbbb"', output: '1', explanation: 'Every longest valid substring contains one b.' }
      ],
      tests: [
        { input: ['abcabcbb'], expected: 3, description: 'Repeated pattern' },
        { input: ['bbbbb'], expected: 1, description: 'All characters equal' },
        { input: ['pwwkew'], expected: 3, description: 'Window advances past repeated characters' },
        { input: [''], expected: 0, description: 'Empty string' }
      ],
      explanation: 'Maintain a sliding window and the last index of each character. When a duplicate falls inside the window, move the left edge past its previous occurrence; each character is processed once.',
      starters: {
        javascript: 'function solution(text) {\n  // Return the longest substring length with no repeated characters.\n}',
        python: 'def solution(text):\n    # Return the longest substring length with no repeated characters.\n    return 0',
        c: 'int solution(const char* text) {\n    // Return the longest substring length with no repeated characters.\n    return 0;\n}',
        java: 'class Solution {\n    public int solution(String text) {\n        // Return the longest substring length with no repeated characters.\n        return 0;\n    }\n}'
      }
    },
    {
      suffix: 'count-islands',
      title: 'Count Connected Islands',
      difficulty: 'Advanced',
      topic: 'Graphs and BFS',
      statement: 'A rectangular grid contains 1 for land and 0 for water. Count the islands, where land cells are connected only horizontally or vertically.',
      inputFormat: 'An array of equal-length strings containing only 0 and 1.',
      outputFormat: 'The number of connected land components.',
      constraints: ['0 <= grid.length <= 200', '0 <= grid[row].length <= 200', 'All rows have equal length.'],
      examples: [
        { input: 'grid = ["110", "010", "001"]', output: '2', explanation: 'The upper-left cells form one island; the final cell is separate.' },
        { input: 'grid = ["10", "01"]', output: '2', explanation: 'Diagonal contact does not connect land cells.' }
      ],
      tests: [
        { input: [['110', '010', '001']], expected: 2, description: 'Separate components' },
        { input: [['10', '01']], expected: 2, description: 'Diagonal cells are separate' },
        { input: [['000', '000']], expected: 0, description: 'All water' },
        { input: [[]], expected: 0, description: 'Empty grid' }
      ],
      explanation: 'Scan every cell. When an unvisited land cell is found, increment the island count and use BFS or DFS to mark all horizontally or vertically connected land.',
      starters: {
        javascript: 'function solution(grid) {\n  // Return the number of four-directionally connected land groups.\n}',
        python: 'def solution(grid):\n    # Return the number of four-directionally connected land groups.\n    return 0',
        c: 'int solution(const char* const* grid, int rowCount, int colCount) {\n    // Return the number of four-directionally connected land groups.\n    return 0;\n}',
        java: 'class Solution {\n    public int solution(String[] grid) {\n        // Return the number of four-directionally connected land groups.\n        return 0;\n    }\n}'
      }
    },
    {
      suffix: 'longest-increasing-subsequence',
      title: 'Longest Increasing Subsequence Length',
      difficulty: 'Advanced',
      topic: 'Dynamic Programming',
      statement: 'Return the length of the longest strictly increasing subsequence of nums. The selected elements must keep their original order but do not need to be adjacent.',
      inputFormat: 'A non-empty integer array nums.',
      outputFormat: 'The length of the longest strictly increasing subsequence.',
      constraints: ['1 <= nums.length <= 5,000', '-1,000,000 <= nums[i] <= 1,000,000'],
      examples: [
        { input: 'nums = [10, 9, 2, 5, 3, 7, 101, 18]', output: '4', explanation: 'One longest subsequence is 2, 3, 7, 18.' },
        { input: 'nums = [7, 7, 7]', output: '1', explanation: 'Strict increase allows only one of the equal values.' }
      ],
      tests: [
        { input: [[10, 9, 2, 5, 3, 7, 101, 18]], expected: 4, description: 'Mixed sequence' },
        { input: [[7, 7, 7]], expected: 1, description: 'Equal values' },
        { input: [[1, 2, 3, 4]], expected: 4, description: 'Already increasing' }
      ],
      explanation: 'Maintain the smallest possible tail value for each subsequence length. Binary search finds where each number replaces or extends a tail, giving O(n log n) time.',
      starters: {
        javascript: 'function solution(nums) {\n  // Return the longest strictly increasing subsequence length.\n}',
        python: 'def solution(nums):\n    # Return the longest strictly increasing subsequence length.\n    return 0',
        c: 'int solution(const int* nums, int numsSize) {\n    // Return the longest strictly increasing subsequence length.\n    return 0;\n}',
        java: 'class Solution {\n    public int solution(int[] nums) {\n        // Return the longest strictly increasing subsequence length.\n        return 0;\n    }\n}'
      }
    },
    {
      suffix: 'minimum-jumps-to-end',
      title: 'Minimum Jumps to the End',
      difficulty: 'Expert',
      topic: 'Greedy Algorithms',
      statement: 'Each array value is the maximum number of positions you may jump forward from that index. Return the fewest jumps needed to reach the final index, or -1 if it is unreachable.',
      inputFormat: 'A non-empty array of non-negative integers nums.',
      outputFormat: 'The minimum jump count, or -1 if the last index cannot be reached.',
      constraints: ['1 <= nums.length <= 100,000', '0 <= nums[i] <= 100,000'],
      examples: [
        { input: 'nums = [2, 3, 1, 1, 4]', output: '2', explanation: 'Jump from index 0 to 1, then from 1 to the end.' },
        { input: 'nums = [3, 2, 1, 0, 4]', output: '-1', explanation: 'Every route becomes stuck at index 3.' }
      ],
      tests: [
        { input: [[2, 3, 1, 1, 4]], expected: 2, description: 'Reachable in two jumps' },
        { input: [[3, 2, 1, 0, 4]], expected: -1, description: 'Unreachable end' },
        { input: [[0]], expected: 0, description: 'Already at the end' },
        { input: [[1, 1, 1, 1]], expected: 3, description: 'One step at a time' }
      ],
      explanation: 'Track the farthest reachable index for the current jump range. When the scan reaches that range boundary, commit one jump and extend the boundary; fail if it cannot advance.',
      starters: {
        javascript: 'function solution(nums) {\n  // Return the fewest forward jumps needed, or -1.\n}',
        python: 'def solution(nums):\n    # Return the fewest forward jumps needed, or -1.\n    return -1',
        c: 'int solution(const int* nums, int numsSize) {\n    // Return the fewest forward jumps needed, or -1.\n    return -1;\n}',
        java: 'class Solution {\n    public int solution(int[] nums) {\n        // Return the fewest forward jumps needed, or -1.\n        return -1;\n    }\n}'
      }
    },
    {
      suffix: 'count-grid-paths',
      title: 'Count Paths Around Blocked Cells',
      difficulty: 'Expert',
      topic: 'Dynamic Programming',
      statement: 'Count paths from the top-left to the bottom-right cell of a rectangular grid. You may move only right or down, and cells marked 1 are blocked.',
      inputFormat: 'A rectangular matrix blocked containing 0 for open cells and 1 for blocked cells.',
      outputFormat: 'The number of valid paths as an integer.',
      constraints: ['1 <= blocked.length, blocked[row].length <= 15', 'Every cell is either 0 or 1.', 'The matrix is rectangular.'],
      examples: [
        { input: 'blocked = [[0,0,0],[0,1,0],[0,0,0]]', output: '2', explanation: 'The obstacle leaves two ways around it.' },
        { input: 'blocked = [[0,0],[0,0]]', output: '2', explanation: 'One path goes right then down; the other goes down then right.' }
      ],
      tests: [
        { input: [[[0, 0, 0], [0, 1, 0], [0, 0, 0]]], expected: 2, description: 'Obstacle blocks the center' },
        { input: [[[0, 0], [0, 0]]], expected: 2, description: 'Open 2 by 2 grid' },
        { input: [[[1]]], expected: 0, description: 'Blocked starting cell' },
        { input: [[[0]]], expected: 1, description: 'Single open cell' }
      ],
      explanation: 'Use a table where each open cell receives paths from above and from the left. Blocked cells receive zero; the bottom-right value is the answer.',
      starters: {
        javascript: 'function solution(blocked) {\n  // Return the number of right/down paths avoiding blocked cells.\n}',
        python: 'def solution(blocked):\n    # Return the number of right/down paths avoiding blocked cells.\n    return 0',
        c: 'int solution(const int* const* blocked, int rowCount, int colCount) {\n    // Return the number of right/down paths avoiding blocked cells.\n    return 0;\n}',
        java: 'class Solution {\n    public int solution(int[][] blocked) {\n        // Return the number of right/down paths avoiding blocked cells.\n        return 0;\n    }\n}'
      }
    }
  ];

  expandedProblems.forEach(problem => {
    Object.keys(languages).forEach(language => {
      questions.push({
        id: `${language}-${problem.suffix}`,
        language,
        languageLabel: languages[language].label,
        difficulty: problem.difficulty,
        topic: problem.topic,
        title: problem.title,
        statement: problem.statement,
        inputFormat: problem.inputFormat,
        outputFormat: problem.outputFormat,
        constraints: problem.constraints.slice(),
        examples: problem.examples.map(example => ({ ...example })),
        explanation: problem.explanation,
        starterCode: problem.starters[language],
        entryFunction: 'solution',
        testCases: problem.tests.map(test => ({ ...test })),
        attribution: 'Original problem written for GLITCH-RUNNER. No external statement or test data reused.'
      });
    });
  });

  const htmlQuestions = [
    {
      id: 'html-semantic-page',
      language: 'html',
      languageLabel: 'HTML',
      title: 'Build a Semantic Landing Page',
      difficulty: 'Beginner',
      topic: 'Semantic HTML',
      statement: 'Create a small landing page for a local coding club. Use semantic page landmarks rather than generic containers, include one descriptive page heading, and provide a navigation landmark.',
      inputFormat: 'A complete HTML document.',
      outputFormat: 'Markup with a header, navigation, main content, one h1, and footer.',
      constraints: ['Use semantic elements for page regions.', 'Include exactly one h1.', 'Navigation must have an accessible name.'],
      examples: [
        { input: 'Club name: Byte Garden', output: 'A page with header, nav, main, h1, and footer landmarks.', explanation: 'Semantic landmarks communicate the document structure to browsers and assistive technology.' },
        { input: 'Heading: Learn by building', output: 'The main region contains the page h1.', explanation: 'The primary page heading belongs in the main content region.' }
      ],
      explanation: 'Prefer header, nav, main, and footer for their intended landmarks. Keep the heading hierarchy clear and give navigation an accessible label.',
      starterCode: `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Byte Garden</title></head>
<body>
  <!-- Add semantic page regions and content. -->
</body>
</html>`,
      testCases: [
        { description: 'Page landmarks and heading', checks: [{ selector: 'header', count: 1 }, { selector: 'nav[aria-label]', count: 1 }, { selector: 'main', count: 1 }, { selector: 'main h1', count: 1 }, { selector: 'footer', count: 1 }] },
        { description: 'Document language and title', checks: [{ selector: 'html[lang]', count: 1 }, { selector: 'title', count: 1 }] }
      ],
      attribution: 'Original GLITCH-RUNNER exercise. Structural checks use the browser DOM parser; not a full standards validator.'
    },
    {
      id: 'html-accessible-form',
      language: 'html',
      languageLabel: 'HTML',
      title: 'Create an Accessible Contact Form',
      difficulty: 'Foundation',
      topic: 'Forms and Accessibility',
      statement: 'Create a contact form with a required email field and a message field. Each control must have an explicitly associated visible label. Use native input types and a submit button.',
      inputFormat: 'A complete HTML document containing a form.',
      outputFormat: 'A form with labeled email and message controls plus a submit button.',
      constraints: ['The email input must be required and use type=email.', 'Labels must reference their controls by matching for and id values.', 'Use a textarea for the message.'],
      examples: [
        { input: 'Email and message controls', output: 'Both controls have matching label for/id pairs.', explanation: 'Explicit label associations provide a larger click target and a programmatic name.' },
        { input: 'Empty email field', output: 'The required email control blocks invalid form submission.', explanation: 'Native required and email constraints allow the browser to report invalid input.' }
      ],
      explanation: 'Use a form, a label for each control, unique matching ids, type=email, required, and a submit button. Native HTML validation is preferable to custom behavior where it meets the need.',
      starterCode: `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Contact</title></head>
<body>
  <!-- Add the labeled form controls. -->
</body>
</html>`,
      testCases: [
        { description: 'Required email input', checks: [{ selector: 'form', count: 1 }, { selector: 'input[type="email"][required]', count: 1 }, { selector: 'textarea', count: 1 }, { selector: 'button[type="submit"], input[type="submit"]', count: 1 }] },
        { description: 'Explicit labels', checks: [{ selector: 'label[for]', count: 2 }, { selector: 'input[type="email"][id]', count: 1 }, { selector: 'textarea[id]', count: 1 }] }
      ],
      attribution: 'Original GLITCH-RUNNER exercise. Structural checks use the browser DOM parser; not a full standards validator.'
    },
    {
      id: 'html-data-table',
      language: 'html',
      languageLabel: 'HTML',
      title: 'Mark Up a Results Table',
      difficulty: 'Intermediate',
      topic: 'Tables and Accessibility',
      statement: 'Represent three coding-club challenge results in a data table. Include a descriptive caption, a header row with scoped column headings, and a table body with at least one data row.',
      inputFormat: 'A complete HTML document containing one table.',
      outputFormat: 'A data table with caption, thead, scoped th cells, and tbody rows.',
      constraints: ['Use table markup only for tabular data.', 'Provide a caption.', 'Each column header must use scope=col.'],
      examples: [
        { input: 'Columns: Challenge, Solved, Time', output: 'A table with three column headers and a caption.', explanation: 'A caption describes the table and scoped headers associate labels with data cells.' },
        { input: 'One completed challenge', output: 'At least one data row inside tbody.', explanation: 'Keep table headers and data rows in their appropriate sections.' }
      ],
      explanation: 'Use caption, thead, tbody, and th scope=col to communicate relationships. Avoid using tables as a layout mechanism.',
      starterCode: `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Challenge results</title></head>
<body>
  <!-- Add an accessible results table. -->
</body>
</html>`,
      testCases: [
        { description: 'Table sections and caption', checks: [{ selector: 'table caption', count: 1 }, { selector: 'table thead', count: 1 }, { selector: 'table tbody tr', count: 1 }] },
        { description: 'Column headings', checks: [{ selector: 'table thead th[scope="col"]', count: 3 }] }
      ],
      attribution: 'Original GLITCH-RUNNER exercise. Structural checks use the browser DOM parser; not a full standards validator.'
    },
    {
      id: 'html-media-navigation',
      language: 'html',
      languageLabel: 'HTML',
      title: 'Add Accessible Media and Navigation',
      difficulty: 'Advanced',
      topic: 'Media and Links',
      statement: 'Create a short tutorial page with a named navigation region containing a working in-page link, a video player with controls, and a text alternative describing the video for users who cannot access it.',
      inputFormat: 'A complete HTML document.',
      outputFormat: 'Named navigation, a fragment link with a matching target, and controlled video with a text alternative.',
      constraints: ['The navigation link fragment must match an element id.', 'The video must expose native controls.', 'Provide a nearby descriptive text alternative.'],
      examples: [
        { input: 'Navigation link to #lesson', output: 'An element with id=lesson exists.', explanation: 'A fragment link should resolve to a meaningful destination in the document.' },
        { input: 'Tutorial video', output: 'A video element has controls and descriptive fallback text.', explanation: 'Native controls expose playback interaction; text helps communicate the media context.' }
      ],
      explanation: 'Use a descriptive accessible name for navigation, a valid fragment destination, native media controls, and useful text alongside the media.',
      starterCode: `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Video lesson</title></head>
<body>
  <!-- Add navigation, lesson content, and accessible video markup. -->
</body>
</html>`,
      testCases: [
        { description: 'Navigation target resolves', checks: [{ selector: 'nav[aria-label]', count: 1 }, { selector: 'nav a[href="#lesson"]', count: 1 }, { selector: '#lesson', count: 1 }] },
        { description: 'Video controls and text alternative', checks: [{ selector: 'video[controls]', count: 1 }, { selector: 'video[aria-label], video[aria-labelledby], video + p', count: 1 }] }
      ],
      attribution: 'Original GLITCH-RUNNER exercise. Structural checks use the browser DOM parser; not a full standards validator.'
    },
    {
      id: 'html-document-validation',
      language: 'html',
      languageLabel: 'HTML',
      title: 'Validate a Document Skeleton',
      difficulty: 'Expert',
      topic: 'HTML Validation',
      statement: 'Create a well-formed HTML5 document for a short help page. Include the HTML5 doctype, document language, character encoding, title, a main landmark, and a labeled email form. Avoid duplicate IDs and broken in-page links.',
      inputFormat: 'A complete HTML5 document.',
      outputFormat: 'Valid structural markup satisfying the document and reference checks.',
      constraints: ['The doctype must be html.', 'Every id must be unique.', 'Every label for value and same-document fragment link must resolve to an element id.'],
      examples: [
        { input: '<a href="#help">Help</a> with <section id="help">', output: 'The fragment link resolves to exactly one document id.', explanation: 'A same-page fragment should point to an existing target.' },
        { input: '<label for="email">Email</label><input id="email" type="email">', output: 'The label is associated with the email control.', explanation: 'Matching for and id values form an explicit label-control association.' }
      ],
      explanation: 'A browser parser can check useful structural properties, but it is not a complete HTML conformance checker. Use a standards validator for production documents.',
      starterCode: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Help</title>
</head>
<body>
  <!-- Add a main landmark, an in-page link, and a labeled email form. -->
</body>
</html>`,
      testCases: [
        { description: 'HTML5 document landmarks', checks: [{ selector: 'html[lang]', count: 1 }, { selector: 'head > meta[charset]', count: 1 }, { selector: 'head > title', count: 1 }, { selector: 'main', count: 1 }], rules: ['doctype', 'uniqueIds', 'fragmentTargets'] },
        { description: 'Form label association', checks: [{ selector: 'form input[type="email"][id]', count: 1 }, { selector: 'form label[for]', count: 1 }], rules: ['labels'] }
      ],
      attribution: 'Original GLITCH-RUNNER exercise. Includes focused structural rules; not a complete WHATWG conformance validator.'
    },
    {
      id: 'html-descriptive-image',
      language: 'html',
      languageLabel: 'HTML',
      title: 'Describe an Informative Image',
      difficulty: 'Foundation',
      topic: 'Accessibility',
      statement: 'Add an informative image to a coding-club article. Give it concise alternative text and place it in a figure with a caption that provides its visible context.',
      inputFormat: 'A complete HTML document containing one article image.',
      outputFormat: 'A figure containing an informative image with non-empty alt text and a figcaption.',
      constraints: ['The image must have meaningful non-empty alt text.', 'Use figure and figcaption for the image and its visible context.'],
      examples: [
        { input: 'Image: students collaborating at laptops', output: 'An image with concise text describing the collaboration.', explanation: 'Useful alternative text communicates the image information when it cannot be seen.' },
        { input: 'Caption: Saturday coding workshop', output: 'A figcaption associated with the image.', explanation: 'A caption provides context visible to all readers.' }
      ],
      explanation: 'Write alternative text for the image information, not a generic label such as “image”. Use figure and figcaption when the caption belongs with that media.',
      starterCode: `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Coding club article</title></head>
<body>
  <article>
    <h1>Saturday at the coding club</h1>
    <!-- Add an informative image and its caption. -->
  </article>
</body>
</html>`,
      testCases: [
        { description: 'Image has non-empty alternative text', checks: [{ selector: 'article figure img[alt]:not([alt=""])', count: 1 }] },
        { description: 'Image caption is present', checks: [{ selector: 'article figure figcaption', count: 1 }] }
      ],
      attribution: 'Original GLITCH-RUNNER exercise. Structural checks use the browser DOM parser; not a complete accessibility audit.'
    },
    {
      id: 'html-skip-navigation',
      language: 'html',
      languageLabel: 'HTML',
      title: 'Add a Skip Link and Named Navigation',
      difficulty: 'Advanced',
      topic: 'Links and Navigation',
      statement: 'Create a documentation page with a skip link that moves keyboard users to the main content and a navigation landmark with an accessible name. The fragment target must exist and IDs must be unique.',
      inputFormat: 'A complete HTML document containing a skip link, navigation, and main content.',
      outputFormat: 'A page with a working #main-content link, a named navigation landmark, and unique IDs.',
      constraints: ['The skip link must target the main element.', 'Navigation must have an accessible name.', 'All IDs must be unique and fragment links must resolve.'],
      examples: [
        { input: 'Skip link: #main-content', output: 'An anchor points to the main content element.', explanation: 'A skip link lets keyboard users bypass repeated navigation.' },
        { input: 'Navigation label: Documentation', output: 'The navigation landmark has an accessible name.', explanation: 'A name distinguishes the navigation region from other page landmarks.' }
      ],
      explanation: 'Place a visible-on-focus skip link before the main page content, give the navigation a concise accessible name, and make every fragment destination unique.',
      starterCode: `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Documentation</title></head>
<body>
  <!-- Add a skip link, named navigation, and the main content region. -->
</body>
</html>`,
      testCases: [
        { description: 'Skip link points to main content', checks: [{ selector: 'a[href="#main-content"]', count: 1 }, { selector: 'main#main-content', count: 1 }], rules: ['fragmentTargets'] },
        { description: 'Named navigation and unique IDs', checks: [{ selector: 'nav[aria-label], nav[aria-labelledby]', count: 1 }], rules: ['uniqueIds'] }
      ],
      attribution: 'Original GLITCH-RUNNER exercise. Structural checks use the browser DOM parser; not a complete accessibility audit.'
    }
  ];

  window.CODING_QUESTION_BANK = questions.concat(htmlQuestions);
  window.CODING_ARENA_LANGUAGES = [
    { id: 'javascript', label: 'JavaScript', premium: false, icon: 'JS' },
    { id: 'python', label: 'Python', premium: false, icon: 'Py' },
    { id: 'c', label: 'C', premium: false, icon: 'C' },
    { id: 'java', label: 'Java', premium: false, icon: 'J' },
    { id: 'html', label: 'HTML', premium: false, icon: '</>' },
    { id: 'cpp', label: 'C++', premium: true, icon: 'C++' },
    { id: 'csharp', label: 'C#', premium: true, icon: 'C#' },
    { id: 'go', label: 'Go', premium: true, icon: 'Go' },
    { id: 'ruby', label: 'Ruby', premium: true, icon: 'Rb' },
    { id: 'swift', label: 'Swift', premium: true, icon: 'Sw' }
  ];
})();

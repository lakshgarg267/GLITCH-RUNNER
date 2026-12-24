(function () {
  const topicMaps = {
    iteration: {
      javascript: ['loops'], python: ['loops'], c: ['loops'], java: ['loops'],
      cpp: ['loops'], csharp: ['loops'], go: ['loops'], ruby: ['loops'], swift: ['loops']
    },
    strings: {
      javascript: ['arrays'], python: ['strings'], c: ['arrays'], java: ['strings'],
      cpp: ['strings'], csharp: ['arrays'], go: ['strings'], ruby: ['strings'], swift: ['strings']
    },
    arrays: {
      javascript: ['arrays'], python: ['collections'], c: ['arrays'], java: ['arrays'],
      cpp: ['arrays'], csharp: ['arrays'], go: ['arrays'], ruby: ['collections'], swift: ['collections']
    },
    collections: {
      javascript: ['collections'], python: ['collections'], c: ['arrays'], java: ['collections'],
      cpp: ['stl'], csharp: ['collections'], go: ['maps'], ruby: ['collections'], swift: ['collections']
    },
    functions: {
      javascript: ['functions'], python: ['functions'], c: ['functions'], java: ['methods'],
      cpp: ['functions'], csharp: ['methods'], go: ['functions'], ruby: ['methods'], swift: ['functions']
    },
    conditions: {
      javascript: ['conditions'], python: ['conditions'], c: ['conditions'], java: ['conditions'],
      cpp: ['conditions'], csharp: ['conditions'], go: ['conditions'], ruby: ['conditions'], swift: ['conditions']
    },
    sorting: {
      javascript: ['sorting'], python: ['sorting'], c: ['sorting'], java: ['sorting'],
      cpp: ['sorting'], csharp: ['sorting'], go: ['sorting'], ruby: ['sorting'], swift: ['sorting']
    },
    graphs: {
      javascript: ['dsa'], python: ['dsa'], c: ['dsa'], java: ['dsa'],
      cpp: ['dsa'], csharp: ['dsa'], go: ['dsa'], ruby: ['dsa'], swift: ['dsa']
    },
    problemSolving: {
      javascript: ['problem-solving'], python: ['problem-solving'], c: ['problem-solving'],
      java: ['problem-solving'], cpp: ['problem-solving'], csharp: ['problem-solving'],
      go: ['problem-solving'], ruby: ['problem-solving'], swift: ['problem-solving']
    },
    searching: {
      javascript: ['searching'], python: ['searching'], c: ['searching'], java: ['searching'],
      cpp: ['searching'], csharp: ['searching'], go: ['searching'], ruby: ['searching'], swift: ['searching']
    },
    dynamicProgramming: {
      javascript: ['dsa', 'interview'], python: ['dsa', 'interview'], c: ['dsa', 'interview'],
      java: ['dsa', 'interview'], cpp: ['dsa', 'interview'], csharp: ['dsa', 'interview'],
      go: ['dsa', 'interview'], ruby: ['dsa', 'interview'], swift: ['dsa', 'interview']
    },
    hashMaps: {
      javascript: ['hash-maps'], python: ['hash-maps'], c: ['hash-maps'], java: ['hash-maps'],
      cpp: ['hash-maps'], csharp: ['hash-maps'], go: ['hash-maps'], ruby: ['hash-maps'], swift: ['hash-maps']
    },
    twoPointers: {
      javascript: ['two-pointers'], python: ['two-pointers'], c: ['two-pointers'], java: ['two-pointers'],
      cpp: ['two-pointers'], csharp: ['two-pointers'], go: ['two-pointers'], ruby: ['two-pointers'], swift: ['two-pointers']
    },
    slidingWindow: {
      javascript: ['sliding-window'], python: ['sliding-window'], c: ['sliding-window'], java: ['sliding-window'],
      cpp: ['sliding-window'], csharp: ['sliding-window'], go: ['sliding-window'], ruby: ['sliding-window'], swift: ['sliding-window']
    },
    linkedLists: {
      javascript: ['linked-lists'], python: ['linked-lists'], c: ['linked-lists'], java: ['linked-lists'],
      cpp: ['linked-lists'], csharp: ['linked-lists'], go: ['linked-lists'], ruby: ['linked-lists'], swift: ['linked-lists']
    },
    stacksQueues: {
      javascript: ['stacks-queues'], python: ['stacks-queues'], c: ['stacks-queues'], java: ['stacks-queues'],
      cpp: ['stacks-queues'], csharp: ['stacks-queues'], go: ['stacks-queues'], ruby: ['stacks-queues'], swift: ['stacks-queues']
    },
    trees: {
      javascript: ['trees'], python: ['trees'], c: ['trees'], java: ['trees'],
      cpp: ['trees'], csharp: ['trees'], go: ['trees'], ruby: ['trees'], swift: ['trees']
    },
    greedy: {
      javascript: ['greedy'], python: ['greedy'], c: ['greedy'], java: ['greedy'],
      cpp: ['greedy'], csharp: ['greedy'], go: ['greedy'], ruby: ['greedy'], swift: ['greedy']
    },
    bitManipulation: {
      javascript: ['bit-manipulation'], python: ['bit-manipulation'], c: ['bit-manipulation'], java: ['bit-manipulation'],
      cpp: ['bit-manipulation'], csharp: ['bit-manipulation'], go: ['bit-manipulation'], ruby: ['bit-manipulation'], swift: ['bit-manipulation']
    },
    backtracking: {
      javascript: ['recursion'], python: ['recursion'], c: ['recursion'], java: ['recursion'],
      cpp: ['recursion'], csharp: ['recursion'], go: ['recursion'], ruby: ['recursion'], swift: ['recursion']
    }
  };

  const questions = [
    {
      id: 'gr-odd-reading-count-v1',
      title: 'Odd Reading Count',
      difficulty: 'beginner',
      topics: ['iteration', 'arrays'],
      statement: 'A power monitor records signed integer readings. Count how many readings are odd.',
      inputFormat: 'The first line contains n. The second line contains n space-separated integers.',
      outputFormat: 'Print the number of odd readings.',
      constraints: ['1 <= n <= 100000', '-1000000000 <= ai <= 1000000000'],
      examples: [
        { input: '5\n2 7 -3 8 0\n', output: '2\n', explanation: 'The odd readings are 7 and -3.' },
        { input: '4\n2 4 6 8\n', output: '0\n', explanation: 'Every reading is even.' }
      ],
      testCases: [
        { stdin: '5\n2 7 -3 8 0\n', expectedOutput: '2\n', visibility: 'sample', description: 'Positive and negative odd values' },
        { stdin: '4\n2 4 6 8\n', expectedOutput: '0\n', visibility: 'sample', description: 'No odd values' },
        { stdin: '3\n-5 -1 9\n', expectedOutput: '3\n', visibility: 'hidden', description: 'All values are odd' }
      ]
    },
    {
      id: 'gr-reverse-pulse-v1',
      title: 'Reverse Pulse',
      difficulty: 'beginner',
      topics: ['strings'],
      statement: 'A diagnostic pulse is stored as a lowercase string. Print its characters in reverse order.',
      inputFormat: 'One line contains a non-empty lowercase English string s.',
      outputFormat: 'Print s reversed.',
      constraints: ['1 <= length(s) <= 200000', 's contains only lowercase English letters.'],
      examples: [
        { input: 'runner\n', output: 'rennur\n', explanation: 'Read the characters from the final position to the first.' },
        { input: 'a\n', output: 'a\n', explanation: 'A one-character string is unchanged.' }
      ],
      testCases: [
        { stdin: 'runner\n', expectedOutput: 'rennur\n', visibility: 'sample', description: 'Reverse a word' },
        { stdin: 'a\n', expectedOutput: 'a\n', visibility: 'sample', description: 'One character' },
        { stdin: 'glitchrunner\n', expectedOutput: 'rennurhctilg\n', visibility: 'hidden', description: 'Longer signal' }
      ]
    },
    {
      id: 'gr-coldest-station-v1',
      title: 'Coldest Station',
      difficulty: 'beginner',
      topics: ['iteration', 'arrays'],
      statement: 'Find the lowest temperature recorded across a row of stations.',
      inputFormat: 'The first line contains n. The second line contains n space-separated temperatures.',
      outputFormat: 'Print the minimum temperature.',
      constraints: ['1 <= n <= 100000', '-1000000000 <= ai <= 1000000000'],
      examples: [
        { input: '5\n18 -4 7 -12 3\n', output: '-12\n', explanation: '-12 is the smallest reading.' },
        { input: '1\n42\n', output: '42\n', explanation: 'The only reading is the minimum.' }
      ],
      testCases: [
        { stdin: '5\n18 -4 7 -12 3\n', expectedOutput: '-12\n', visibility: 'sample', description: 'Mixed temperatures' },
        { stdin: '1\n42\n', expectedOutput: '42\n', visibility: 'sample', description: 'Single station' },
        { stdin: '4\n-9 -9 -9 -9\n', expectedOutput: '-9\n', visibility: 'hidden', description: 'Repeated minimum' }
      ]
    },
    {
      id: 'gr-digit-checksum-v1',
      title: 'Digit Checksum',
      difficulty: 'beginner',
      topics: ['iteration', 'strings'],
      statement: 'A device serial number is a non-negative decimal integer. Print the sum of its decimal digits.',
      inputFormat: 'One line contains a non-negative decimal integer n.',
      outputFormat: 'Print the sum of the digits of n.',
      constraints: ['0 <= n <= 10^18'],
      examples: [
        { input: '5082\n', output: '15\n', explanation: '5 + 0 + 8 + 2 = 15.' },
        { input: '0\n', output: '0\n', explanation: 'The digit sum of zero is zero.' }
      ],
      testCases: [
        { stdin: '5082\n', expectedOutput: '15\n', visibility: 'sample', description: 'Several digits including zero' },
        { stdin: '0\n', expectedOutput: '0\n', visibility: 'sample', description: 'Zero' },
        { stdin: '999999999999999999\n', expectedOutput: '162\n', visibility: 'hidden', description: 'Maximum-length value' }
      ]
    },
    {
      id: 'gr-calibration-gcd-v1',
      title: 'Calibration GCD',
      difficulty: 'foundation',
      topics: ['functions', 'problemSolving'],
      statement: 'Two calibration intervals repeat in fixed integer steps. Find the greatest positive step size that divides both interval lengths.',
      inputFormat: 'One line contains two non-negative integers a and b.',
      outputFormat: 'Print gcd(a, b). Define gcd(0, 0) as 0.',
      constraints: ['0 <= a, b <= 1000000000000000000'],
      examples: [
        { input: '84 30\n', output: '6\n', explanation: '6 is the greatest integer dividing both values.' },
        { input: '0 17\n', output: '17\n', explanation: 'Every positive divisor of 17 divides zero as well.' }
      ],
      testCases: [
        { stdin: '84 30\n', expectedOutput: '6\n', visibility: 'sample', description: 'Shared factors' },
        { stdin: '0 17\n', expectedOutput: '17\n', visibility: 'sample', description: 'One zero input' },
        { stdin: '0 0\n', expectedOutput: '0\n', visibility: 'hidden', description: 'Both values zero' }
      ]
    },
    {
      id: 'gr-cyclic-array-shift-v1',
      title: 'Cyclic Array Shift',
      difficulty: 'foundation',
      topics: ['arrays', 'iteration'],
      statement: 'Rotate a sequence to the right by k positions. Values that pass the final position continue from the beginning.',
      inputFormat: 'The first line contains n and k. The second line contains n integers.',
      outputFormat: 'Print the rotated sequence on one line, separated by spaces.',
      constraints: ['1 <= n <= 100000', '0 <= k <= 1000000000', '-1000000000 <= ai <= 1000000000'],
      examples: [
        { input: '5 2\n1 2 3 4 5\n', output: '4 5 1 2 3\n', explanation: 'The final two values move to the front.' },
        { input: '3 0\n7 8 9\n', output: '7 8 9\n', explanation: 'A zero shift leaves the sequence unchanged.' }
      ],
      testCases: [
        { stdin: '5 2\n1 2 3 4 5\n', expectedOutput: '4 5 1 2 3\n', visibility: 'sample', description: 'Rotate by two' },
        { stdin: '3 0\n7 8 9\n', expectedOutput: '7 8 9\n', visibility: 'sample', description: 'No shift' },
        { stdin: '4 10\n1 2 3 4\n', expectedOutput: '3 4 1 2\n', visibility: 'hidden', description: 'Shift larger than the array' }
      ]
    },
    {
      id: 'gr-count-target-words-v1',
      title: 'Target Word Count',
      difficulty: 'foundation',
      topics: ['strings', 'collections'],
      statement: 'Count the exact occurrences of a target word in a list of lowercase words.',
      inputFormat: 'The first line contains n and target. The second line contains n space-separated words.',
      outputFormat: 'Print the number of words exactly equal to target.',
      constraints: ['1 <= n <= 100000', 'Each word has length from 1 to 40 and contains lowercase English letters.'],
      examples: [
        { input: '6 echo\nsun echo moon echo echo star\n', output: '3\n', explanation: 'The word echo occurs three times.' },
        { input: '3 code\nrun play test\n', output: '0\n', explanation: 'No word matches code.' }
      ],
      testCases: [
        { stdin: '6 echo\nsun echo moon echo echo star\n', expectedOutput: '3\n', visibility: 'sample', description: 'Several exact matches' },
        { stdin: '3 code\nrun play test\n', expectedOutput: '0\n', visibility: 'sample', description: 'No matches' },
        { stdin: '4 a\na aa a aaa\n', expectedOutput: '2\n', visibility: 'hidden', description: 'Whole-word comparison' }
      ]
    },
    {
      id: 'gr-missing-beacon-number-v1',
      title: 'Missing Beacon Number',
      difficulty: 'foundation',
      topics: ['arrays', 'problemSolving'],
      statement: 'The beacon identifiers should contain every integer from 0 through n exactly once, but one identifier is missing. Find it.',
      inputFormat: 'The first line contains n. The second line contains n distinct integers from the range [0, n].',
      outputFormat: 'Print the missing integer.',
      constraints: ['1 <= n <= 1000000'],
      examples: [
        { input: '4\n0 1 3 4\n', output: '2\n', explanation: 'Only identifier 2 is absent from 0 through 4.' },
        { input: '1\n0\n', output: '1\n', explanation: 'Identifier 1 is missing.' }
      ],
      testCases: [
        { stdin: '4\n0 1 3 4\n', expectedOutput: '2\n', visibility: 'sample', description: 'Missing middle identifier' },
        { stdin: '1\n0\n', expectedOutput: '1\n', visibility: 'sample', description: 'Missing final identifier' },
        { stdin: '3\n1 2 3\n', expectedOutput: '0\n', visibility: 'hidden', description: 'Missing zero' }
      ]
    },
    {
      id: 'gr-merge-ordered-streams-v1',
      title: 'Merge Ordered Streams',
      difficulty: 'intermediate',
      topics: ['arrays', 'sorting'],
      statement: 'Two non-decreasing telemetry streams must be combined into one non-decreasing stream. Preserve every value, including duplicates.',
      inputFormat: 'The first line contains n and m. The next two lines contain n and m non-decreasing integers.',
      outputFormat: 'Print all n + m values in non-decreasing order, separated by spaces.',
      constraints: ['0 <= n, m <= 100000', '1 <= n + m', '-1000000000 <= ai <= 1000000000'],
      examples: [
        { input: '4 3\n1 4 4 9\n2 4 10\n', output: '1 2 4 4 4 9 10\n', explanation: 'All values are merged and duplicates are retained.' },
        { input: '0 2\n\n-3 5\n', output: '-3 5\n', explanation: 'An empty stream contributes no values.' }
      ],
      testCases: [
        { stdin: '4 3\n1 4 4 9\n2 4 10\n', expectedOutput: '1 2 4 4 4 9 10\n', visibility: 'sample', description: 'Interleaved values and duplicates' },
        { stdin: '0 2\n\n-3 5\n', expectedOutput: '-3 5\n', visibility: 'sample', description: 'One empty stream' },
        { stdin: '3 0\n-2 0 8\n\n', expectedOutput: '-2 0 8\n', visibility: 'hidden', description: 'Second stream empty' }
      ]
    },
    {
      id: 'gr-longest-distinct-streak-v1',
      title: 'Longest Distinct Signal',
      difficulty: 'intermediate',
      topics: ['strings', 'collections'],
      statement: 'Find the length of the longest contiguous substring in which no character appears more than once.',
      inputFormat: 'One line contains a lowercase English string s.',
      outputFormat: 'Print the maximum length of a substring with all distinct characters.',
      constraints: ['1 <= length(s) <= 200000', 's contains only lowercase English letters.'],
      examples: [
        { input: 'abcaabcd\n', output: '4\n', explanation: 'The substring abcd has four distinct characters.' },
        { input: 'aaaa\n', output: '1\n', explanation: 'A substring can contain only one a.' }
      ],
      testCases: [
        { stdin: 'abcaabcd\n', expectedOutput: '4\n', visibility: 'sample', description: 'Repeated values with a longer later window' },
        { stdin: 'aaaa\n', expectedOutput: '1\n', visibility: 'sample', description: 'All characters equal' },
        { stdin: 'abcdef\n', expectedOutput: '6\n', visibility: 'hidden', description: 'All characters distinct' }
      ]
    },
    {
      id: 'gr-grid-island-count-v1',
      title: 'Grid Island Count',
      difficulty: 'intermediate',
      topics: ['graphs', 'collections'],
      statement: 'A map contains land cells marked 1 and water cells marked 0. Count four-directionally connected land regions.',
      inputFormat: 'The first line contains rows and columns. The next rows lines each contain a string of 0 and 1 characters.',
      outputFormat: 'Print the number of connected land regions.',
      constraints: ['1 <= rows, columns <= 1000', 'rows * columns <= 1000000'],
      examples: [
        { input: '4 5\n11000\n01010\n00010\n10100\n', output: '4\n', explanation: 'Diagonal contact does not connect islands.' },
        { input: '2 3\n000\n000\n', output: '0\n', explanation: 'There is no land.' }
      ],
      testCases: [
        { stdin: '4 5\n11000\n01010\n00010\n10100\n', expectedOutput: '4\n', visibility: 'sample', description: 'Separate regions and diagonal cells' },
        { stdin: '2 3\n000\n000\n', expectedOutput: '0\n', visibility: 'sample', description: 'All water' },
        { stdin: '3 3\n111\n101\n111\n', expectedOutput: '1\n', visibility: 'hidden', description: 'Land connected around an interior water cell' }
      ]
    },
    {
      id: 'gr-minimum-coin-pack-v1',
      title: 'Minimum Coin Pack',
      difficulty: 'intermediate',
      topics: ['dynamicProgramming', 'problemSolving'],
      statement: 'Given unlimited supplies of listed coin values, find the fewest coins needed to make an exact amount. Print -1 if it cannot be made.',
      inputFormat: 'The first line contains amount and m. The second line contains m positive coin values.',
      outputFormat: 'Print the minimum number of coins, or -1 if no exact combination exists.',
      constraints: ['0 <= amount <= 10000', '1 <= m <= 100', '1 <= coin value <= 10000'],
      examples: [
        { input: '11 3\n1 5 7\n', output: '3\n', explanation: 'Two 5-value coins and one 1-value coin make 11.' },
        { input: '3 1\n2\n', output: '-1\n', explanation: 'No combination of 2-value coins makes 3.' }
      ],
      testCases: [
        { stdin: '11 3\n1 5 7\n', expectedOutput: '3\n', visibility: 'sample', description: 'Minimum combination uses three coins' },
        { stdin: '3 1\n2\n', expectedOutput: '-1\n', visibility: 'sample', description: 'Amount cannot be formed' },
        { stdin: '0 2\n3 4\n', expectedOutput: '0\n', visibility: 'hidden', description: 'Zero amount' }
      ]
    },
    {
      id: 'gr-weighted-relay-route-v1',
      title: 'Weighted Relay Route',
      difficulty: 'advanced',
      topics: ['graphs', 'searching'],
      statement: 'Relay links have positive travel costs. Find the minimum total cost from station 1 to station n in an undirected network.',
      inputFormat: 'The first line contains n and m. Each of the next m lines contains u, v, and positive cost w.',
      outputFormat: 'Print the minimum travel cost, or -1 if station n is unreachable.',
      constraints: ['1 <= n <= 200000', '0 <= m <= 300000', '1 <= w <= 1000000000', 'The answer fits in a signed 64-bit integer.'],
      examples: [
        { input: '4 4\n1 2 8\n1 3 2\n3 2 1\n2 4 3\n', output: '6\n', explanation: 'The cheapest route is 1 -> 3 -> 2 -> 4.' },
        { input: '3 1\n1 2 5\n', output: '-1\n', explanation: 'Station 3 is disconnected.' }
      ],
      testCases: [
        { stdin: '4 4\n1 2 8\n1 3 2\n3 2 1\n2 4 3\n', expectedOutput: '6\n', visibility: 'sample', description: 'A cheaper multi-edge route' },
        { stdin: '3 1\n1 2 5\n', expectedOutput: '-1\n', visibility: 'sample', description: 'Unreachable destination' },
        { stdin: '1 0\n', expectedOutput: '0\n', visibility: 'hidden', description: 'Single station' }
      ]
    },
    {
      id: 'gr-merge-maintenance-windows-v1',
      title: 'Merge Maintenance Windows',
      difficulty: 'advanced',
      topics: ['sorting', 'collections'],
      statement: 'Maintenance windows that overlap or touch must be merged into a single window. Output the resulting disjoint windows in order.',
      inputFormat: 'The first line contains n. Each of the next n lines contains start and end, where start <= end.',
      outputFormat: 'Print k, the number of merged windows, then print each merged start and end on its own line.',
      constraints: ['1 <= n <= 200000', '-1000000000 <= start <= end <= 1000000000'],
      examples: [
        { input: '4\n1 3\n2 6\n8 10\n10 12\n', output: '2\n1 6\n8 12\n', explanation: 'The first pair overlaps; the last pair touches and is merged.' },
        { input: '1\n5 5\n', output: '1\n5 5\n', explanation: 'A single-point window remains one interval.' }
      ],
      testCases: [
        { stdin: '4\n1 3\n2 6\n8 10\n10 12\n', expectedOutput: '2\n1 6\n8 12\n', visibility: 'sample', description: 'Overlap and touching endpoints' },
        { stdin: '1\n5 5\n', expectedOutput: '1\n5 5\n', visibility: 'sample', description: 'One point interval' },
        { stdin: '3\n-5 -1\n0 2\n4 8\n', expectedOutput: '3\n-5 -1\n0 2\n4 8\n', visibility: 'hidden', description: 'Already separated intervals' }
      ]
    },
    {
      id: 'gr-course-dependency-order-v1',
      title: 'Course Dependency Order',
      difficulty: 'advanced',
      topics: ['graphs', 'collections'],
      statement: 'Each directed dependency u v means course u must be completed before course v. Print the lexicographically smallest valid course order, or -1 if dependencies contain a cycle.',
      inputFormat: 'The first line contains n and m. Each of the next m lines contains a directed pair u v. Courses are numbered 1 through n.',
      outputFormat: 'Print all n course numbers in the selected order, or -1 if no valid order exists.',
      constraints: ['1 <= n <= 200000', '0 <= m <= 300000', 'There are no duplicate dependency pairs.'],
      examples: [
        { input: '4 3\n1 3\n2 3\n3 4\n', output: '1 2 3 4\n', explanation: 'Choosing the smallest available course at each step gives this order.' },
        { input: '2 2\n1 2\n2 1\n', output: '-1\n', explanation: 'The two courses form a cycle.' }
      ],
      testCases: [
        { stdin: '4 3\n1 3\n2 3\n3 4\n', expectedOutput: '1 2 3 4\n', visibility: 'sample', description: 'Multiple valid prefixes resolved lexicographically' },
        { stdin: '2 2\n1 2\n2 1\n', expectedOutput: '-1\n', visibility: 'sample', description: 'Cycle detection' },
        { stdin: '3 0\n', expectedOutput: '1 2 3\n', visibility: 'hidden', description: 'No dependencies' }
      ]
    },
    {
      id: 'gr-top-frequency-codes-v1',
      title: 'Top Frequency Codes',
      difficulty: 'advanced',
      topics: ['collections', 'sorting'],
      statement: 'Rank integer event codes by descending frequency. Break ties by ascending numeric code and print the first k codes.',
      inputFormat: 'The first line contains n and k. The second line contains n integers.',
      outputFormat: 'Print k distinct codes in rank order, separated by spaces.',
      constraints: ['1 <= k <= number of distinct codes <= n <= 200000', '-1000000000 <= ai <= 1000000000'],
      examples: [
        { input: '8 3\n4 4 2 2 2 9 9 1\n', output: '2 4 9\n', explanation: 'Code 2 occurs three times; codes 4 and 9 tie, so 4 comes first.' },
        { input: '5 2\n-1 3 -1 3 7\n', output: '-1 3\n', explanation: '-1 and 3 tie in frequency and are ordered numerically.' }
      ],
      testCases: [
        { stdin: '8 3\n4 4 2 2 2 9 9 1\n', expectedOutput: '2 4 9\n', visibility: 'sample', description: 'Frequency and tie ordering' },
        { stdin: '5 2\n-1 3 -1 3 7\n', expectedOutput: '-1 3\n', visibility: 'sample', description: 'Negative numeric tie-break' },
        { stdin: '4 1\n8 8 9 9\n', expectedOutput: '8\n', visibility: 'hidden', description: 'Smallest code wins equal frequency' }
      ]
    },
    {
      id: 'gr-fenwick-signal-ledger-v1',
      title: 'Fenwick Signal Ledger',
      difficulty: 'expert',
      topics: ['dynamicProgramming', 'arrays'],
      statement: 'Maintain an integer array under point additions and answer inclusive range-sum queries.',
      inputFormat: 'The first line contains n and q. The second line contains n initial values. Each remaining line is either "add i delta" or "sum left right". Indices are 1-based.',
      outputFormat: 'For each sum command, print the sum of the requested range on its own line.',
      constraints: ['1 <= n, q <= 200000', '-1000000000 <= initial value, delta <= 1000000000', 'All queried sums fit in signed 64-bit integers.'],
      examples: [
        { input: '5 4\n1 2 3 4 5\nsum 2 4\nadd 3 5\nsum 1 3\nsum 4 5\n', output: '9\n11\n9\n', explanation: 'The update changes the third value from 3 to 8.' },
        { input: '2 2\n-2 7\nsum 1 2\nadd 1 2\n', output: '5\n', explanation: 'The first query sums both initial values.' }
      ],
      testCases: [
        { stdin: '5 4\n1 2 3 4 5\nsum 2 4\nadd 3 5\nsum 1 3\nsum 4 5\n', expectedOutput: '9\n11\n9\n', visibility: 'sample', description: 'Updates and range queries' },
        { stdin: '2 2\n-2 7\nsum 1 2\nadd 1 2\n', expectedOutput: '5\n', visibility: 'sample', description: 'Negative initial values' },
        { stdin: '1 3\n6\nsum 1 1\nadd 1 -10\nsum 1 1\n', expectedOutput: '6\n-4\n', visibility: 'hidden', description: 'Single-element ranges' }
      ]
    },
    {
      id: 'gr-longest-increasing-signal-v1',
      title: 'Longest Increasing Signal',
      difficulty: 'expert',
      topics: ['dynamicProgramming', 'searching'],
      statement: 'Find the length of the longest strictly increasing subsequence. The selected values need not be adjacent.',
      inputFormat: 'The first line contains n. The second line contains n integers.',
      outputFormat: 'Print the length of a longest strictly increasing subsequence.',
      constraints: ['1 <= n <= 200000', '-1000000000 <= ai <= 1000000000'],
      examples: [
        { input: '8\n10 9 2 5 3 7 101 18\n', output: '4\n', explanation: 'One longest subsequence is 2, 3, 7, 18.' },
        { input: '5\n5 4 3 2 1\n', output: '1\n', explanation: 'A decreasing sequence has no increasing pair.' }
      ],
      testCases: [
        { stdin: '8\n10 9 2 5 3 7 101 18\n', expectedOutput: '4\n', visibility: 'sample', description: 'Several candidate subsequences' },
        { stdin: '5\n5 4 3 2 1\n', expectedOutput: '1\n', visibility: 'sample', description: 'Strictly decreasing values' },
        { stdin: '6\n2 2 2 2 2 2\n', expectedOutput: '1\n', visibility: 'hidden', description: 'Equal values are not strictly increasing' }
      ]
    },
    {
      id: 'gr-capacity-bay-knapsack-v1',
      title: 'Capacity Bay',
      difficulty: 'expert',
      topics: ['dynamicProgramming', 'problemSolving'],
      statement: 'Choose items with integer weights and values to maximize total value without exceeding the bay capacity. Each item can be selected at most once.',
      inputFormat: 'The first line contains n and capacity. Each of the next n lines contains an item weight and value.',
      outputFormat: 'Print the maximum achievable value.',
      constraints: ['1 <= n <= 2000', '0 <= capacity <= 2000', '1 <= weight <= 2000', '0 <= value <= 1000000000'],
      examples: [
        { input: '4 7\n2 6\n2 10\n3 12\n5 20\n', output: '30\n', explanation: 'The weight-2 item worth 10 and the weight-5 item worth 20 fill capacity.' },
        { input: '2 1\n2 100\n3 200\n', output: '0\n', explanation: 'Neither item fits.' }
      ],
      testCases: [
        { stdin: '4 7\n2 6\n2 10\n3 12\n5 20\n', expectedOutput: '30\n', visibility: 'sample', description: 'Capacity constraint selects a combination' },
        { stdin: '2 1\n2 100\n3 200\n', expectedOutput: '0\n', visibility: 'sample', description: 'No item fits' },
        { stdin: '3 5\n5 8\n3 5\n2 4\n', expectedOutput: '9\n', visibility: 'hidden', description: 'Do not reuse a selected item' }
      ]
    },
    {
      id: 'gr-palindrome-substring-count-v1',
      title: 'Palindrome Substring Count',
      difficulty: 'expert',
      topics: ['strings', 'dynamicProgramming'],
      statement: 'Count every contiguous substring that reads the same forward and backward. Different positions count as different substrings.',
      inputFormat: 'One line contains a non-empty lowercase English string s.',
      outputFormat: 'Print the number of palindromic substrings.',
      constraints: ['1 <= length(s) <= 2000', 's contains only lowercase English letters.'],
      examples: [
        { input: 'aaa\n', output: '6\n', explanation: 'There are three single letters, two length-two substrings, and one length-three substring.' },
        { input: 'abc\n', output: '3\n', explanation: 'Only the three single-character substrings are palindromes.' }
      ],
      testCases: [
        { stdin: 'aaa\n', expectedOutput: '6\n', visibility: 'sample', description: 'Overlapping palindromes' },
        { stdin: 'abc\n', expectedOutput: '3\n', visibility: 'sample', description: 'Single-character palindromes only' },
        { stdin: 'abba\n', expectedOutput: '6\n', visibility: 'hidden', description: 'Even-length palindrome' }
      ]
    },
    {
      id: 'gr-two-sensor-pair-v1',
      title: 'Two-Sensor Pair',
      difficulty: 'foundation',
      topics: ['twoPointers'],
      statement: 'A sorted row of sensor readings may contain two values whose sum equals a target. Determine whether such a pair exists, using two pointers rather than searching every pair.',
      inputFormat: 'The first line contains n and target. The second line contains n non-decreasing integers.',
      outputFormat: 'Print YES if two distinct positions sum to target; otherwise print NO.',
      constraints: ['2 <= n <= 200000', '-1000000000 <= ai, target <= 1000000000'],
      examples: [
        { input: '5 11\n1 2 4 7 9\n', output: 'YES\n', explanation: 'The values 2 and 9 sum to 11.' },
        { input: '4 20\n1 3 6 8\n', output: 'NO\n', explanation: 'No pair reaches 20.' }
      ],
      testCases: [
        { stdin: '5 11\n1 2 4 7 9\n', expectedOutput: 'YES\n', visibility: 'sample', description: 'A matching pair exists' },
        { stdin: '4 20\n1 3 6 8\n', expectedOutput: 'NO\n', visibility: 'sample', description: 'No pair reaches the target' },
        { stdin: '4 6\n1 2 2 4\n', expectedOutput: 'YES\n', visibility: 'hidden', description: 'Equal values at different positions' }
      ]
    },
    {
      id: 'gr-active-bit-count-v1',
      title: 'Active Bit Count',
      difficulty: 'beginner',
      topics: ['bitManipulation'],
      statement: 'A non-negative integer stores active switches in its binary representation. Count the bits equal to 1.',
      inputFormat: 'One line contains a non-negative integer n.',
      outputFormat: 'Print the number of set bits in n.',
      constraints: ['0 <= n <= 1000000000000000000'],
      examples: [
        { input: '13\n', output: '3\n', explanation: '13 is 1101 in binary and has three set bits.' },
        { input: '0\n', output: '0\n', explanation: 'Zero has no set bits.' }
      ],
      testCases: [
        { stdin: '13\n', expectedOutput: '3\n', visibility: 'sample', description: 'Several set bits' },
        { stdin: '0\n', expectedOutput: '0\n', visibility: 'sample', description: 'Zero' },
        { stdin: '1000000000000000000\n', expectedOutput: '24\n', visibility: 'hidden', description: 'Large integer' }
      ]
    },
    {
      id: 'gr-bracket-airlock-v1',
      title: 'Bracket Airlock',
      difficulty: 'foundation',
      topics: ['stacksQueues'],
      statement: 'An airlock command is valid only when every opening bracket is closed by the matching type in last-in, first-out order.',
      inputFormat: 'One line contains a non-empty string made only of (, ), [, ], {, and }.',
      outputFormat: 'Print YES when the brackets are balanced; otherwise print NO.',
      constraints: ['1 <= length(s) <= 200000'],
      examples: [
        { input: '{[()]}\n', output: 'YES\n', explanation: 'Each bracket closes the most recent unmatched opening bracket.' },
        { input: '([)]\n', output: 'NO\n', explanation: 'The closing brackets do not match the nesting order.' }
      ],
      testCases: [
        { stdin: '{[()]}\n', expectedOutput: 'YES\n', visibility: 'sample', description: 'Nested bracket types' },
        { stdin: '([)]\n', expectedOutput: 'NO\n', visibility: 'sample', description: 'Incorrect nesting' },
        { stdin: '(((())))\n', expectedOutput: 'YES\n', visibility: 'hidden', description: 'Deep nesting' }
      ]
    },
    {
      id: 'gr-queue-dispatch-v1',
      title: 'Queue Dispatch',
      difficulty: 'foundation',
      topics: ['stacksQueues'],
      statement: 'Process a first-in, first-out dispatch queue. A push command adds an integer; a pop command removes and prints the oldest queued value, or prints EMPTY when the queue has no values.',
      inputFormat: 'The first line contains q. Each of the next q lines is either "push x" or "pop".',
      outputFormat: 'Print one line for every pop command: the removed integer or EMPTY.',
      constraints: ['1 <= q <= 200000', '-1000000000 <= x <= 1000000000'],
      examples: [
        { input: '5\npush 4\npush 9\npop\npop\npop\n', output: '4\n9\nEMPTY\n', explanation: 'Values leave the queue in the order they were added.' },
        { input: '3\npop\npush -2\npop\n', output: 'EMPTY\n-2\n', explanation: 'An empty pop does not add or remove a value.' }
      ],
      testCases: [
        { stdin: '5\npush 4\npush 9\npop\npop\npop\n', expectedOutput: '4\n9\nEMPTY\n', visibility: 'sample', description: 'FIFO order and empty queue' },
        { stdin: '3\npop\npush -2\npop\n', expectedOutput: 'EMPTY\n-2\n', visibility: 'sample', description: 'Push after an empty pop' },
        { stdin: '6\npush 1\npop\npush 2\npush 3\npop\npop\n', expectedOutput: '1\n2\n3\n', visibility: 'hidden', description: 'Repeated queue reuse' }
      ]
    },
    {
      id: 'gr-linked-relay-cycle-v1',
      title: 'Linked Relay Cycle',
      difficulty: 'intermediate',
      topics: ['linkedLists'],
      statement: 'A singly linked relay chain stores one next-node index for each node. Starting at node 1, determine whether following next pointers eventually revisits a node.',
      inputFormat: 'The first line contains n. The second line contains n integers next[1] through next[n], where 0 means the node has no successor and values 1 through n identify another node.',
      outputFormat: 'Print YES if the chain starting at node 1 contains a cycle; otherwise print NO.',
      constraints: ['1 <= n <= 200000', '0 <= next[i] <= n'],
      examples: [
        { input: '4\n2 3 4 2\n', output: 'YES\n', explanation: 'The chain 1 -> 2 -> 3 -> 4 -> 2 revisits node 2.' },
        { input: '4\n2 3 0 2\n', output: 'NO\n', explanation: 'The chain from node 1 ends at node 3.' }
      ],
      testCases: [
        { stdin: '4\n2 3 4 2\n', expectedOutput: 'YES\n', visibility: 'sample', description: 'Cycle reachable from the head' },
        { stdin: '4\n2 3 0 2\n', expectedOutput: 'NO\n', visibility: 'sample', description: 'Chain terminates' },
        { stdin: '3\n1 0 3\n', expectedOutput: 'YES\n', visibility: 'hidden', description: 'Head points to itself' }
      ]
    },
    {
      id: 'gr-rooted-tree-height-v1',
      title: 'Rooted Tree Height',
      difficulty: 'intermediate',
      topics: ['trees'],
      statement: 'A connected tree is rooted at node 1. Find the greatest number of edges on a path from the root to any node.',
      inputFormat: 'The first line contains n. Each of the next n - 1 lines contains an undirected edge u v.',
      outputFormat: 'Print the height of the tree measured in edges.',
      constraints: ['1 <= n <= 200000', 'The input edges form a tree on nodes 1 through n.'],
      examples: [
        { input: '5\n1 2\n1 3\n3 4\n3 5\n', output: '2\n', explanation: 'The farthest nodes are two edges from node 1.' },
        { input: '1\n', output: '0\n', explanation: 'The root alone has height zero.' }
      ],
      testCases: [
        { stdin: '5\n1 2\n1 3\n3 4\n3 5\n', expectedOutput: '2\n', visibility: 'sample', description: 'Several branches' },
        { stdin: '1\n', expectedOutput: '0\n', visibility: 'sample', description: 'Single-node tree' },
        { stdin: '4\n1 2\n2 3\n3 4\n', expectedOutput: '3\n', visibility: 'hidden', description: 'A path-shaped tree' }
      ]
    },
    {
      id: 'gr-compatible-shifts-v1',
      title: 'Compatible Shifts',
      difficulty: 'advanced',
      topics: ['greedy', 'sorting'],
      statement: 'Choose the largest number of non-overlapping work shifts. A shift may begin exactly when the previous selected shift ends.',
      inputFormat: 'The first line contains n. Each of the next n lines contains a start and end time, with start <= end.',
      outputFormat: 'Print the maximum number of compatible shifts.',
      constraints: ['1 <= n <= 200000', '-1000000000 <= start <= end <= 1000000000'],
      examples: [
        { input: '4\n1 3\n2 5\n3 4\n4 6\n', output: '3\n', explanation: 'Select [1,3], [3,4], and [4,6].' },
        { input: '3\n1 4\n2 5\n3 6\n', output: '1\n', explanation: 'Every pair of shifts overlaps.' }
      ],
      testCases: [
        { stdin: '4\n1 3\n2 5\n3 4\n4 6\n', expectedOutput: '3\n', visibility: 'sample', description: 'Touching endpoints are compatible' },
        { stdin: '3\n1 4\n2 5\n3 6\n', expectedOutput: '1\n', visibility: 'sample', description: 'All shifts overlap' },
        { stdin: '1\n7 7\n', expectedOutput: '1\n', visibility: 'hidden', description: 'Zero-duration shift' }
      ]
    },
    {
      id: 'gr-target-sum-subsets-v1',
      title: 'Target Sum Subsets',
      difficulty: 'expert',
      topics: ['backtracking', 'dynamicProgramming'],
      statement: 'Count the subsets of distinct positive values whose sum is exactly the target. Each value may be selected at most once.',
      inputFormat: 'The first line contains n and target. The second line contains n distinct positive integers.',
      outputFormat: 'Print the number of subsets with sum equal to target.',
      constraints: ['1 <= n <= 24', '1 <= target <= 1000000000', '1 <= ai <= 1000000000'],
      examples: [
        { input: '4 6\n1 2 3 5\n', output: '2\n', explanation: 'The subsets {1, 5} and {1, 2, 3} total 6.' },
        { input: '3 4\n2 6 9\n', output: '0\n', explanation: 'No subset totals 4.' }
      ],
      testCases: [
        { stdin: '4 6\n1 2 3 5\n', expectedOutput: '2\n', visibility: 'sample', description: 'Two different subsets reach the target' },
        { stdin: '3 4\n2 6 9\n', expectedOutput: '0\n', visibility: 'sample', description: 'No matching subset' },
        { stdin: '4 7\n1 2 4 8\n', expectedOutput: '1\n', visibility: 'hidden', description: 'One exact combination' }
      ]
    },
    {
      id: 'gr-window-maximum-v1',
      title: 'Window Maximum',
      difficulty: 'intermediate',
      topics: ['slidingWindow', 'arrays'],
      statement: 'For every contiguous window of exactly k readings, report the largest reading in that window.',
      inputFormat: 'The first line contains n and k. The second line contains n integers.',
      outputFormat: 'Print the n - k + 1 window maxima in order, separated by spaces.',
      constraints: ['1 <= k <= n <= 200000', '-1000000000 <= ai <= 1000000000'],
      examples: [
        { input: '8 3\n1 3 -1 -3 5 3 6 7\n', output: '3 3 5 5 6 7\n', explanation: 'Each output is the maximum of the corresponding three consecutive values.' },
        { input: '4 1\n-2 0 5 3\n', output: '-2 0 5 3\n', explanation: 'A window of size one returns its only value.' }
      ],
      testCases: [
        { stdin: '8 3\n1 3 -1 -3 5 3 6 7\n', expectedOutput: '3 3 5 5 6 7\n', visibility: 'sample', description: 'Overlapping windows' },
        { stdin: '4 1\n-2 0 5 3\n', expectedOutput: '-2 0 5 3\n', visibility: 'sample', description: 'Single-value windows' },
        { stdin: '3 3\n4 -1 9\n', expectedOutput: '9\n', visibility: 'hidden', description: 'One window spans the full array' }
      ]
    },
    {
      id: 'gr-first-repeat-code-v1',
      title: 'First Repeated Code',
      difficulty: 'intermediate',
      topics: ['hashMaps'],
      statement: 'Scan event codes from left to right and find the first code whose value has appeared earlier. If no value repeats, report NONE.',
      inputFormat: 'The first line contains n. The second line contains n integers.',
      outputFormat: 'Print the repeated value with the earliest second occurrence, or NONE.',
      constraints: ['1 <= n <= 200000', '-1000000000 <= ai <= 1000000000'],
      examples: [
        { input: '6\n4 2 7 2 4 7\n', output: '2\n', explanation: 'The second occurrence of 2 appears before the second occurrences of 4 and 7.' },
        { input: '4\n1 3 5 7\n', output: 'NONE\n', explanation: 'Every code appears once.' }
      ],
      testCases: [
        { stdin: '6\n4 2 7 2 4 7\n', expectedOutput: '2\n', visibility: 'sample', description: 'Earliest second occurrence wins' },
        { stdin: '4\n1 3 5 7\n', expectedOutput: 'NONE\n', visibility: 'sample', description: 'All values distinct' },
        { stdin: '5\n8 8 2 2 8\n', expectedOutput: '8\n', visibility: 'hidden', description: 'Repeat at the second position' }
      ]
    }
  ];

  const bank = window.CURATED_CODING_BANK;
  if (!Array.isArray(bank)) throw new Error('The original coding bank must load before its expansion.');
  const seenIds = new Set(bank.map(question => question.id));
  const seenPrompts = new Set(bank.map(question =>
    [question.statement, question.inputFormat, question.outputFormat]
      .join('\u001f').replace(/\s+/g, ' ').trim().toLowerCase()
  ));

  questions.forEach(question => {
    if (seenIds.has(question.id)) throw new Error(`Duplicate expanded question ID: ${question.id}`);
    const fingerprint = [question.statement, question.inputFormat, question.outputFormat]
      .join('\u001f').replace(/\s+/g, ' ').trim().toLowerCase();
    if (seenPrompts.has(fingerprint)) throw new Error(`Duplicate expanded problem content: ${question.id}`);
    if (!question.examples.length || !question.testCases.length || !question.constraints.length) {
      throw new Error(`Expanded question is incomplete: ${question.id}`);
    }
    question.languageTopics = {};
    question.topics.forEach(topic => {
      const mapping = topicMaps[topic];
      if (!mapping) throw new Error(`Unknown topic mapping ${topic} in ${question.id}`);
      Object.entries(mapping).forEach(([language, ids]) => {
        question.languageTopics[language] = Array.from(new Set([
          ...(question.languageTopics[language] || []),
          ...ids
        ]));
      });
    });
    question.license = 'GLITCH-RUNNER-ORIGINAL';
    seenIds.add(question.id);
    seenPrompts.add(fingerprint);
    delete question.topics;
  });

  bank.push(...questions);
  window.PHASE3D_CODING_BANK = questions;
})();

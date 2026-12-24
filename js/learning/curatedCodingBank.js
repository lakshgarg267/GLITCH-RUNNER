(function () {
  const compiledLanguages = [
    'javascript', 'python', 'c', 'java', 'cpp', 'csharp', 'go', 'ruby', 'swift'
  ];

  const starterCode = {
    javascript: "const fs = require('fs');\nconst tokens = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);\n// Parse input and print the required result.\n",
    python: "import sys\n\ntokens = sys.stdin.read().split()\n# Parse input and print the required result.\n",
    c: '#include <stdio.h>\n\nint main(void) {\n    /* Parse input and print the required result. */\n    return 0;\n}\n',
    java: 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner input = new Scanner(System.in);\n        // Parse input and print the required result.\n    }\n}\n',
    cpp: '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Parse input and print the required result.\n    return 0;\n}\n',
    csharp: 'using System;\nusing System.Linq;\n\nclass Program {\n    static void Main() {\n        var tokens = Console.In.ReadToEnd().Split((char[])null, StringSplitOptions.RemoveEmptyEntries);\n        // Parse input and print the required result.\n    }\n}\n',
    go: 'package main\n\nimport (\n    "bufio"\n    "fmt"\n    "os"\n)\n\nfunc main() {\n    in := bufio.NewReader(os.Stdin)\n    _ = in\n    // Parse input and print the required result.\n    fmt.Println()\n}\n',
    ruby: "tokens = STDIN.read.split\n# Parse input and print the required result.\n",
    swift: 'import Foundation\n\nlet input = String(data: FileHandle.standardInput.readDataToEndOfFile(), encoding: .utf8) ?? ""\nlet tokens = input.split(whereSeparator: { $0.isWhitespace }).map(String.init)\n// Parse input and print the required result.\n'
  };

  const htmlStarter = '<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <title>Page title</title>\n</head>\n<body>\n  <!-- Build the requested page here. -->\n</body>\n</html>\n';

  const questions = [
    {
      id: 'gr-solar-array-total-v1',
      title: 'Solar Array Total',
      difficulty: 'beginner',
      languageTopics: {
        javascript: ['loops', 'arrays', 'problem-solving'],
        python: ['loops', 'collections', 'problem-solving'],
        c: ['loops', 'arrays', 'problem-solving'],
        java: ['loops', 'arrays', 'collections'],
        cpp: ['loops', 'arrays', 'stl'],
        csharp: ['loops', 'arrays', 'collections'],
        go: ['loops', 'arrays', 'collections'],
        ruby: ['iterators', 'collections'],
        swift: ['loops', 'collections']
      },
      statement: 'A solar station reports the energy produced by each of its panels. Read the panel count and their integer readings, then print the total energy.',
      inputFormat: 'The first line contains integer n. The second line contains n space-separated integers a1 through an.',
      outputFormat: 'Print one integer: the sum of all panel readings.',
      constraints: ['1 <= n <= 100000', '-100000 <= ai <= 100000'],
      examples: [
        { input: '4\n3 5 -2 8\n', output: '14\n', explanation: '3 + 5 - 2 + 8 = 14.' },
        { input: '1\n-7\n', output: '-7\n', explanation: 'A single reading is already the total.' }
      ],
      testCases: [
        { stdin: '4\n3 5 -2 8\n', expectedOutput: '14\n', visibility: 'sample', description: 'Mixed readings' },
        { stdin: '1\n-7\n', expectedOutput: '-7\n', visibility: 'sample', description: 'One negative reading' },
        { stdin: '5\n0 0 0 0 0\n', expectedOutput: '0\n', visibility: 'hidden', description: 'All-zero readings' },
        { stdin: '6\n100000 -100000 2 3 -4 5\n', expectedOutput: '6\n', visibility: 'hidden', description: 'Boundary values' }
      ]
    },
    {
      id: 'gr-positive-panel-count-v1',
      title: 'Positive Panel Count',
      difficulty: 'beginner',
      languageTopics: {
        javascript: ['loops', 'arrays', 'problem-solving'],
        python: ['loops', 'collections', 'problem-solving'],
        c: ['loops', 'arrays', 'problem-solving'],
        java: ['loops', 'arrays', 'collections'],
        cpp: ['loops', 'arrays', 'stl'],
        csharp: ['loops', 'arrays', 'collections'],
        go: ['loops', 'arrays', 'collections'],
        ruby: ['iterators', 'collections'],
        swift: ['loops', 'collections']
      },
      statement: 'Count how many sensor readings are strictly greater than zero.',
      inputFormat: 'The first line contains integer n. The second line contains n space-separated integers.',
      outputFormat: 'Print the number of positive readings.',
      constraints: ['1 <= n <= 100000', '-1000000000 <= ai <= 1000000000'],
      examples: [
        { input: '5\n-1 0 4 2 -3\n', output: '2\n', explanation: 'Only 4 and 2 are greater than zero.' },
        { input: '3\n0 0 0\n', output: '0\n', explanation: 'Zero is not positive.' }
      ],
      testCases: [
        { stdin: '5\n-1 0 4 2 -3\n', expectedOutput: '2\n', visibility: 'sample', description: 'Positive, zero, and negative readings' },
        { stdin: '3\n0 0 0\n', expectedOutput: '0\n', visibility: 'sample', description: 'All zeros' },
        { stdin: '4\n1 2 3 4\n', expectedOutput: '4\n', visibility: 'hidden', description: 'All positive readings' }
      ]
    },
    {
      id: 'gr-signal-clamp-v1',
      title: 'Signal Clamp',
      difficulty: 'foundation',
      languageTopics: {
        javascript: ['conditions', 'operators', 'functions'],
        python: ['conditions', 'operators', 'functions'],
        c: ['conditions', 'operators', 'functions'],
        java: ['conditions', 'operators', 'methods'],
        cpp: ['conditions', 'operators', 'functions'],
        csharp: ['conditions', 'operators', 'methods'],
        go: ['conditions', 'operators', 'functions'],
        ruby: ['conditions', 'operators', 'methods'],
        swift: ['conditions', 'operators', 'functions']
      },
      statement: 'A sensor reading must stay inside an allowed inclusive range. Given value, minimum, and maximum, print the value clamped to that range.',
      inputFormat: 'One line contains three integers: value minimum maximum.',
      outputFormat: 'Print one integer equal to min(maximum, max(minimum, value)).',
      constraints: ['-1000000000 <= minimum <= maximum <= 1000000000', '-2000000000 <= value <= 2000000000'],
      examples: [
        { input: '12 0 10\n', output: '10\n', explanation: 'The reading is above the maximum.' },
        { input: '-2 0 10\n', output: '0\n', explanation: 'The reading is below the minimum.' }
      ],
      testCases: [
        { stdin: '12 0 10\n', expectedOutput: '10\n', visibility: 'sample', description: 'Clamp above maximum' },
        { stdin: '-2 0 10\n', expectedOutput: '0\n', visibility: 'sample', description: 'Clamp below minimum' },
        { stdin: '5 0 10\n', expectedOutput: '5\n', visibility: 'hidden', description: 'Value already in range' },
        { stdin: '8 8 8\n', expectedOutput: '8\n', visibility: 'hidden', description: 'Range has one value' }
      ]
    },
    {
      id: 'gr-battery-threshold-v1',
      title: 'Battery Threshold',
      difficulty: 'foundation',
      languageTopics: {
        javascript: ['conditions', 'loops', 'arrays'],
        python: ['conditions', 'loops', 'collections'],
        c: ['conditions', 'loops', 'arrays'],
        java: ['conditions', 'loops', 'arrays'],
        cpp: ['conditions', 'loops', 'arrays'],
        csharp: ['conditions', 'loops', 'arrays'],
        go: ['conditions', 'loops', 'arrays'],
        ruby: ['conditions', 'iterators', 'collections'],
        swift: ['conditions', 'loops', 'collections']
      },
      statement: 'A battery monitor raises an alert for readings at or above a threshold. Count how many readings trigger the alert.',
      inputFormat: 'The first line contains n and threshold t. The second line contains n space-separated readings.',
      outputFormat: 'Print the number of readings greater than or equal to t.',
      constraints: ['1 <= n <= 100000', '0 <= t <= 1000000000', '0 <= ai <= 1000000000'],
      examples: [
        { input: '5 7\n3 7 9 2 7\n', output: '3\n', explanation: 'The readings 7, 9, and 7 reach the threshold.' },
        { input: '4 10\n1 2 3 4\n', output: '0\n', explanation: 'No reading reaches the threshold.' }
      ],
      testCases: [
        { stdin: '5 7\n3 7 9 2 7\n', expectedOutput: '3\n', visibility: 'sample', description: 'Threshold equality counts' },
        { stdin: '4 10\n1 2 3 4\n', expectedOutput: '0\n', visibility: 'sample', description: 'No readings reach threshold' },
        { stdin: '3 0\n0 0 0\n', expectedOutput: '3\n', visibility: 'hidden', description: 'Zero threshold' }
      ]
    },
    {
      id: 'gr-balanced-airlock-v1',
      title: 'Balanced Airlock',
      difficulty: 'intermediate',
      languageTopics: {
        javascript: ['strings', 'collections', 'problem-solving'],
        python: ['strings', 'collections', 'problem-solving'],
        c: ['strings', 'arrays', 'problem-solving'],
        java: ['strings', 'collections', 'problem-solving'],
        cpp: ['strings', 'stl', 'problem-solving'],
        csharp: ['arrays', 'collections', 'problem-solving'],
        go: ['arrays', 'strings', 'problem-solving'],
        ruby: ['strings', 'collections', 'problem-solving'],
        swift: ['strings', 'collections', 'problem-solving']
      },
      statement: 'An airlock control sequence uses only the bracket characters (), [], and {}. Determine whether every opening bracket is closed by the correct type in the correct order.',
      inputFormat: 'One line contains a string s made only of ()[]{} characters. The string may be empty.',
      outputFormat: 'Print YES if the sequence is balanced; otherwise print NO.',
      constraints: ['0 <= length(s) <= 200000'],
      examples: [
        { input: '([]{})\n', output: 'YES\n', explanation: 'Each opening bracket is closed in last-in, first-out order.' },
        { input: '([)]\n', output: 'NO\n', explanation: 'The closing bracket types are in the wrong order.' }
      ],
      testCases: [
        { stdin: '([]{})\n', expectedOutput: 'YES\n', visibility: 'sample', description: 'Nested bracket types' },
        { stdin: '([)]\n', expectedOutput: 'NO\n', visibility: 'sample', description: 'Mismatched nesting' },
        { stdin: '\n', expectedOutput: 'YES\n', visibility: 'hidden', description: 'Empty sequence' },
        { stdin: '(((())))\n', expectedOutput: 'YES\n', visibility: 'hidden', description: 'Deep nesting' },
        { stdin: '(()\n', expectedOutput: 'NO\n', visibility: 'hidden', description: 'Unclosed bracket' }
      ]
    },
    {
      id: 'gr-first-unique-signal-v1',
      title: 'First Unique Signal',
      difficulty: 'intermediate',
      languageTopics: {
        javascript: ['strings', 'collections', 'problem-solving'],
        python: ['strings', 'collections', 'problem-solving'],
        c: ['strings', 'arrays', 'problem-solving'],
        java: ['strings', 'collections', 'problem-solving'],
        cpp: ['strings', 'stl', 'problem-solving'],
        csharp: ['arrays', 'collections', 'problem-solving'],
        go: ['arrays', 'strings', 'problem-solving'],
        ruby: ['strings', 'collections', 'problem-solving'],
        swift: ['strings', 'collections', 'problem-solving']
      },
      statement: 'Find the first character in a lowercase signal that occurs exactly once. If every character repeats, report that no unique character exists.',
      inputFormat: 'One non-empty line contains a lowercase English-letter string s.',
      outputFormat: 'Print the first non-repeating character, or # if no such character exists.',
      constraints: ['1 <= length(s) <= 200000', 's contains only lowercase English letters.'],
      examples: [
        { input: 'swiss\n', output: 'w\n', explanation: 'The first character with frequency one is w.' },
        { input: 'aabb\n', output: '#\n', explanation: 'Every character occurs more than once.' }
      ],
      testCases: [
        { stdin: 'swiss\n', expectedOutput: 'w\n', visibility: 'sample', description: 'Unique character after repeats' },
        { stdin: 'aabb\n', expectedOutput: '#\n', visibility: 'sample', description: 'No unique character' },
        { stdin: 'z\n', expectedOutput: 'z\n', visibility: 'hidden', description: 'Single character' },
        { stdin: 'abacabad\n', expectedOutput: 'c\n', visibility: 'hidden', description: 'First of multiple unique characters' }
      ]
    },
    {
      id: 'gr-shortest-relay-route-v1',
      title: 'Shortest Relay Route',
      difficulty: 'advanced',
      languageTopics: {
        javascript: ['dsa', 'searching', 'problem-solving'],
        python: ['dsa', 'searching', 'problem-solving'],
        c: ['dsa', 'searching', 'problem-solving'],
        java: ['dsa', 'searching', 'problem-solving'],
        cpp: ['dsa', 'searching', 'problem-solving'],
        csharp: ['dsa', 'searching', 'problem-solving'],
        go: ['dsa', 'searching', 'problem-solving'],
        ruby: ['dsa', 'searching', 'problem-solving'],
        swift: ['dsa', 'searching', 'problem-solving']
      },
      statement: 'A relay network has n stations and m undirected links. Find the minimum number of links needed to travel from station start to station target. Print -1 if no route exists.',
      inputFormat: 'The first line contains n and m. The next m lines each contain an undirected edge u v. The final line contains start and target. Stations are numbered 1 through n.',
      outputFormat: 'Print the minimum number of edges in a route, or -1 when the target is unreachable.',
      constraints: ['1 <= n <= 200000', '0 <= m <= 200000', '1 <= u, v, start, target <= n', 'There are no self-loops or duplicate edges.'],
      examples: [
        { input: '5 5\n1 2\n2 3\n1 4\n4 5\n5 3\n1 3\n', output: '2\n', explanation: 'A shortest route is 1 -> 2 -> 3.' },
        { input: '4 2\n1 2\n3 4\n1 4\n', output: '-1\n', explanation: 'The two connected components have no route between them.' }
      ],
      testCases: [
        { stdin: '5 5\n1 2\n2 3\n1 4\n4 5\n5 3\n1 3\n', expectedOutput: '2\n', visibility: 'sample', description: 'Two-edge shortest route' },
        { stdin: '4 2\n1 2\n3 4\n1 4\n', expectedOutput: '-1\n', visibility: 'sample', description: 'Unreachable destination' },
        { stdin: '1 0\n1 1\n', expectedOutput: '0\n', visibility: 'hidden', description: 'Same start and target' },
        { stdin: '6 5\n1 2\n2 3\n3 4\n4 5\n5 6\n1 6\n', expectedOutput: '5\n', visibility: 'hidden', description: 'Long chain' }
      ]
    },
    {
      id: 'gr-beacon-reachability-v1',
      title: 'Beacon Reachability',
      difficulty: 'advanced',
      languageTopics: {
        javascript: ['dsa', 'searching', 'problem-solving'],
        python: ['dsa', 'searching', 'problem-solving'],
        c: ['dsa', 'searching', 'problem-solving'],
        java: ['dsa', 'searching', 'problem-solving'],
        cpp: ['dsa', 'searching', 'problem-solving'],
        csharp: ['dsa', 'searching', 'problem-solving'],
        go: ['dsa', 'searching', 'problem-solving'],
        ruby: ['dsa', 'searching', 'problem-solving'],
        swift: ['dsa', 'searching', 'problem-solving']
      },
      statement: 'A network of n stations is connected by m undirected links. Determine whether a signal sent from source can reach target.',
      inputFormat: 'The first line contains n and m. The next m lines each contain an undirected edge u v. The final line contains source and target. Stations are numbered 1 through n.',
      outputFormat: 'Print YES if target is reachable from source; otherwise print NO.',
      constraints: ['1 <= n <= 200000', '0 <= m <= 200000', '1 <= u, v, source, target <= n', 'There are no self-loops or duplicate edges.'],
      examples: [
        { input: '4 2\n1 2\n2 3\n1 3\n', output: 'YES\n', explanation: 'The path 1 -> 2 -> 3 reaches the target.' },
        { input: '4 2\n1 2\n3 4\n1 4\n', output: 'NO\n', explanation: 'The source and target are in separate components.' }
      ],
      testCases: [
        { stdin: '4 2\n1 2\n2 3\n1 3\n', expectedOutput: 'YES\n', visibility: 'sample', description: 'Target is reachable by multiple edges' },
        { stdin: '4 2\n1 2\n3 4\n1 4\n', expectedOutput: 'NO\n', visibility: 'sample', description: 'Disconnected components' },
        { stdin: '1 0\n1 1\n', expectedOutput: 'YES\n', visibility: 'hidden', description: 'Source equals target' },
        { stdin: '5 4\n1 2\n2 3\n3 4\n4 5\n5 1\n', expectedOutput: 'YES\n', visibility: 'hidden', description: 'Cycle connects the endpoints' }
      ]
    },
    {
      id: 'gr-target-sum-routes-v1',
      title: 'Target-Sum Routes',
      difficulty: 'expert',
      languageTopics: {
        javascript: ['arrays', 'collections', 'problem-solving', 'interview'],
        python: ['collections', 'dsa', 'problem-solving', 'interview'],
        c: ['arrays', 'dsa', 'problem-solving', 'interview'],
        java: ['arrays', 'collections', 'dsa', 'interview'],
        cpp: ['arrays', 'stl', 'dsa', 'interview'],
        csharp: ['arrays', 'collections', 'dsa', 'interview'],
        go: ['arrays', 'maps', 'dsa', 'interview'],
        ruby: ['collections', 'dsa', 'problem-solving', 'interview'],
        swift: ['collections', 'dsa', 'problem-solving', 'interview']
      },
      statement: 'A route log contains positive and negative integer adjustments. Count the contiguous segments whose total is exactly target. The answer can be large.',
      inputFormat: 'The first line contains n and target. The second line contains n space-separated integers.',
      outputFormat: 'Print the number of contiguous segments whose sum equals target.',
      constraints: ['1 <= n <= 200000', '-1000000000 <= target <= 1000000000', '-1000000000 <= ai <= 1000000000', 'The answer fits in a signed 64-bit integer.'],
      examples: [
        { input: '5 3\n1 2 1 -1 3\n', output: '5\n', explanation: 'Five contiguous segments have total 3.' },
        { input: '3 0\n1 -1 0\n', output: '3\n', explanation: 'The matching segments are [1,-1], [0], and [1,-1,0].' }
      ],
      testCases: [
        { stdin: '5 3\n1 2 1 -1 3\n', expectedOutput: '5\n', visibility: 'sample', description: 'Positive and negative adjustments' },
        { stdin: '3 0\n1 -1 0\n', expectedOutput: '3\n', visibility: 'sample', description: 'Zero target with negative values' },
        { stdin: '4 5\n1 1 1 1\n', expectedOutput: '0\n', visibility: 'hidden', description: 'No matching segment' },
        { stdin: '5 2\n2 2 -2 2 0\n', expectedOutput: '7\n', visibility: 'hidden', description: 'Overlapping matching segments' }
      ]
    },
    {
      id: 'gr-nonadjacent-power-v1',
      title: 'Non-Adjacent Power',
      difficulty: 'expert',
      languageTopics: {
        javascript: ['arrays', 'collections', 'dsa', 'problem-solving'],
        python: ['collections', 'dsa', 'problem-solving'],
        c: ['arrays', 'dsa', 'problem-solving'],
        java: ['arrays', 'collections', 'dsa'],
        cpp: ['arrays', 'stl', 'dsa'],
        csharp: ['arrays', 'collections', 'dsa'],
        go: ['arrays', 'dsa', 'problem-solving'],
        ruby: ['collections', 'dsa', 'problem-solving'],
        swift: ['collections', 'dsa', 'problem-solving']
      },
      statement: 'Choose a subset of non-adjacent power cells to maximize the total output. Choosing no cells is allowed, so the result is never negative.',
      inputFormat: 'The first line contains n. The second line contains n non-negative integers describing cell output.',
      outputFormat: 'Print the maximum possible sum with no two chosen cells adjacent.',
      constraints: ['1 <= n <= 200000', '0 <= ai <= 1000000000'],
      examples: [
        { input: '5\n2 7 9 3 1\n', output: '12\n', explanation: 'Choosing 2, 9, and 1 yields 12.' },
        { input: '4\n4 1 1 4\n', output: '8\n', explanation: 'Choose the first and fourth cells.' }
      ],
      testCases: [
        { stdin: '5\n2 7 9 3 1\n', expectedOutput: '12\n', visibility: 'sample', description: 'Classic non-adjacent maximum' },
        { stdin: '4\n4 1 1 4\n', expectedOutput: '8\n', visibility: 'sample', description: 'Choose separated endpoints' },
        { stdin: '3\n0 0 0\n', expectedOutput: '0\n', visibility: 'hidden', description: 'All-zero cells' },
        { stdin: '6\n5 1 1 5 1 5\n', expectedOutput: '15\n', visibility: 'hidden', description: 'Repeated separated peaks' }
      ]
    },
    {
      id: 'gr-html-document-blueprint-v1',
      title: 'Document Blueprint',
      languageTopics: { html: ['document', 'elements', 'metadata'] },
      difficulty: 'beginner',
      statement: 'Create a valid HTML5 document for a small project page. Include a language on the root element, UTF-8 metadata, a descriptive title, a meta description, and a main heading.',
      inputFormat: 'There is no standard input. Submit one HTML document.',
      outputFormat: 'The document must contain the requested document structure and metadata elements.',
      constraints: ['Use semantic HTML elements.', 'Do not use scripts or external resources for this task.'],
      examples: [{ input: 'A page titled “Signal Station” with a short description.', output: 'An HTML document with doctype, lang, charset, title, description metadata, and one h1.' }],
      testCases: [
        { description: 'HTML5 document structure', requiresDoctype: true, checks: [{ selector: 'html[lang]' }, { selector: 'head' }, { selector: 'body' }], visibility: 'sample' },
        { description: 'Document metadata', checks: [{ selector: 'meta[charset]' }, { selector: 'title' }, { selector: 'meta[name="description"][content]' }], visibility: 'hidden' },
        { description: 'Primary heading', checks: [{ selector: 'main h1' }], visibility: 'hidden' }
      ]
    },
    {
      id: 'gr-html-accessible-control-panel-v1',
      title: 'Accessible Control Panel',
      languageTopics: { html: ['forms', 'validation', 'accessibility'] },
      difficulty: 'foundation',
      statement: 'Build a configuration form with a visible label for every control, a required email field, and a submit button. Group related controls with a fieldset and legend.',
      inputFormat: 'There is no standard input. Submit one HTML document.',
      outputFormat: 'The page must expose an accessible, semantically grouped form with browser validation.',
      constraints: ['Use a form element.', 'Associate labels with controls.', 'Use native input validation rather than JavaScript.'],
      examples: [{ input: 'A settings form with an email address and save action.', output: 'A form with fieldset, legend, associated email label, required email input, and submit button.' }],
      testCases: [
        { description: 'Form and grouping', checks: [{ selector: 'form fieldset' }, { selector: 'fieldset legend' }], visibility: 'sample' },
        { description: 'Required email control', checks: [{ selector: 'input[type="email"][required]' }], visibility: 'hidden' },
        { description: 'Label association', checks: [{ selector: 'label[for]' }, { selector: 'button[type="submit"], input[type="submit"]' }], visibility: 'hidden' }
      ]
    },
    {
      id: 'gr-html-media-exhibit-v1',
      title: 'Media Exhibit',
      languageTopics: { html: ['media', 'accessibility', 'page-building'] },
      difficulty: 'intermediate',
      statement: 'Create a media exhibit with a meaningful heading, a figure and caption, an image with useful alternative text, and an audio or video player with controls.',
      inputFormat: 'There is no standard input. Submit one HTML document.',
      outputFormat: 'The page must present media with semantic context and accessible descriptions.',
      constraints: ['Use figure and figcaption for the exhibit image.', 'Provide non-empty image alternative text.', 'Enable native media controls.'],
      examples: [{ input: 'An exhibit about a night-sky recording.', output: 'A headed page with a captioned image and an accessible audio or video element.' }],
      testCases: [
        { description: 'Semantic exhibit', checks: [{ selector: 'main h1' }, { selector: 'figure figcaption' }], visibility: 'sample' },
        { description: 'Described image', checks: [{ selector: 'figure img[alt]:not([alt=""])' }], visibility: 'hidden' },
        { description: 'Operable media', checks: [{ selector: 'audio[controls], video[controls]' }], visibility: 'hidden' }
      ]
    },
    {
      id: 'gr-html-data-atlas-v1',
      title: 'Accessible Data Atlas',
      languageTopics: { html: ['tables', 'accessibility', 'semantic'] },
      difficulty: 'advanced',
      statement: 'Present a small data set as an accessible table. Include a caption, column headers with scope, a header group, and at least two body rows.',
      inputFormat: 'There is no standard input. Submit one HTML document.',
      outputFormat: 'The document must contain a well-structured table with caption and scoped headers.',
      constraints: ['Use table, caption, thead, tbody, and th elements.', 'Every column header must declare scope="col".'],
      examples: [{ input: 'A table comparing three planet observations.', output: 'A captioned table with a thead row and at least two tbody rows.' }],
      testCases: [
        { description: 'Table structure', checks: [{ selector: 'table caption' }, { selector: 'table thead' }, { selector: 'table tbody tr:nth-child(2)' }], visibility: 'sample' },
        { description: 'Accessible column headers', checks: [{ selector: 'table thead th[scope="col"]' }], visibility: 'hidden' }
      ]
    },
    {
      id: 'gr-html-safe-embed-dashboard-v1',
      title: 'Safe Embed Dashboard',
      languageTopics: { html: ['embedded', 'security', 'metadata'] },
      difficulty: 'expert',
      statement: 'Create a compact dashboard containing an external content frame. Give the frame a useful title and sandbox it; the frame must not receive same-origin or top-navigation privileges.',
      inputFormat: 'There is no standard input. Submit one HTML document.',
      outputFormat: 'The document must contain a titled, sandboxed iframe with a restricted sandbox token set.',
      constraints: ['The iframe must have a non-empty title.', 'Do not include allow-same-origin or allow-top-navigation in sandbox.'],
      examples: [{ input: 'An embedded public chart.', output: 'An iframe with title and sandbox attributes that omit privileged tokens.' }],
      testCases: [
        { description: 'Titled embedded content', checks: [{ selector: 'iframe[title]:not([title=""])' }], visibility: 'sample' },
        { description: 'Restricted sandbox policy', checks: [{ selector: 'iframe[sandbox]' }], forbiddenAttributes: [{ selector: 'iframe', attribute: 'sandbox', tokens: ['allow-same-origin', 'allow-top-navigation'] }], visibility: 'hidden' }
      ]
    },
    {
      id: 'gr-html-semantic-resource-hub-v1',
      title: 'Semantic Resource Hub',
      languageTopics: { html: ['semantic', 'links', 'lists', 'page-building', 'templates'] },
      difficulty: 'expert',
      statement: 'Build a small resource hub with a page header, primary navigation, main content, a list of at least three useful links, a reusable template for a resource card, and a footer. Use meaningful link text and valid href attributes.',
      inputFormat: 'There is no standard input. Submit one HTML document.',
      outputFormat: 'The page must use landmark elements and provide a navigable resource list.',
      constraints: ['Use header, nav, main, and footer landmarks.', 'Include at least three list items with links.', 'Link text must not be empty.', 'Include a template element for a reusable resource card.'],
      examples: [{ input: 'A resource page for learning web standards.', output: 'A landmark-structured page with a list of descriptive links and a reusable card template.' }],
      testCases: [
        { description: 'Page landmarks', checks: [{ selector: 'header' }, { selector: 'nav' }, { selector: 'main' }, { selector: 'footer' }], visibility: 'sample' },
        { description: 'Resource navigation', checks: [{ selector: 'main ul li:nth-child(3) a[href]' }], visibility: 'hidden' },
        { description: 'Descriptive links', checks: [{ selector: 'main a[href]:not(:empty)' }], visibility: 'hidden' },
        { description: 'Reusable resource card', checks: [{ selector: 'template' }], visibility: 'hidden' }
      ]
    }
  ];

  questions.forEach(question => {
    question.license = 'GLITCH-RUNNER-ORIGINAL';
  });

  function isValidQuestion(question) {
    if (!question || typeof question.id !== 'string' || typeof question.title !== 'string' ||
      typeof question.statement !== 'string' || typeof question.inputFormat !== 'string' ||
      typeof question.outputFormat !== 'string' || !Array.isArray(question.constraints) ||
      !Array.isArray(question.examples) || !question.examples.length ||
      !Array.isArray(question.testCases) || !question.testCases.length) return false;
    if (question.languageTopics && question.languageTopics.html) {
      return question.testCases.every(testCase =>
        typeof testCase.description === 'string' &&
        Array.isArray(testCase.checks) && testCase.checks.length > 0
      );
    }
    return question.testCases.every(testCase =>
      typeof testCase.stdin === 'string' && typeof testCase.expectedOutput === 'string'
    );
  }

  const invalidQuestions = questions.filter(question => !isValidQuestion(question));
  const duplicateIds = questions.filter((question, index) =>
    questions.findIndex(candidate => candidate.id === question.id) !== index
  );
  if (invalidQuestions.length || duplicateIds.length) {
    throw new Error(`Curated coding bank invalid: ${invalidQuestions.length} malformed, ${duplicateIds.length} duplicate IDs.`);
  }

  const provider = {
    id: 'glitch-runner-original',
    name: 'GLITCH-RUNNER Original Coding Bank',
    contentType: 'complete',
    supports: criteria => Boolean(criteria.language && criteria.level && criteria.topic),
    fetchQuestions(criteria) {
      const { language, level, topic } = criteria;
      return questions
        .filter(question => question.difficulty === level)
        .filter(question => Array.isArray(question.languageTopics[language]) &&
          question.languageTopics[language].includes(topic))
        .map(question => ({
          ...question,
          language,
          topic,
          topicTitle: window.CodingPractice?.getTaxonomy(language)
            .find(([topicId]) => topicId === topic)?.[1] || topic,
          contentType: 'complete',
          runnable: true,
          source: 'GLITCH-RUNNER Original Coding Bank',
          license: 'GLITCH-RUNNER-ORIGINAL',
          attribution: 'Original GLITCH-RUNNER coding challenge',
          starterCode: language === 'html' ? htmlStarter : starterCode[language],
          examples: question.examples.map(example => ({ ...example })),
          testCases: question.testCases.map(testCase => ({ ...testCase }))
        }));
    }
  };

  window.CURATED_CODING_BANK = questions;
  window.CodePracticeProviders.register(provider);
})();

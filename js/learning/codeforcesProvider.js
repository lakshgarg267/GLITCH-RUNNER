(function () {
  let cachedProblems = null;
  let cachedAt = 0;
  let lastRequestAt = 0;
  const topicTags = {
    syntax: ['implementation'],
    variables: ['implementation', 'math'],
    operators: ['implementation', 'math'],
    conditions: ['implementation'],
    loops: ['implementation'],
    functions: ['implementation'],
    arrays: ['data structures'],
    collections: ['data structures'],
    strings: ['strings'],
    searching: ['binary search'],
    sorting: ['sortings'],
    recursion: ['dfs and similar', 'dp'],
    dsa: ['data structures', 'graphs', 'trees'],
    algorithms: ['dp', 'greedy', 'graphs', 'sortings'],
    'problem-solving': ['implementation', 'math', 'greedy'],
    interview: ['implementation', 'data structures', 'dp'],
    fundamentals: ['implementation'],
    methods: ['implementation'],
    oop: ['implementation'],
    errors: ['implementation'],
    exceptions: ['implementation'],
    maps: ['data structures'],
    iterators: ['implementation'],
    'page-building': null,
    document: null,
    elements: null,
    semantic: null,
    links: null,
    lists: null,
    tables: null,
    forms: null,
    validation: null,
    accessibility: null,
    media: null,
    embedded: null,
    metadata: null,
    security: null,
    pointers: null,
    memory: null,
    'dynamic-memory': null,
    preprocessor: null,
    raII: null,
    raii: null,
    templates: null,
    stl: ['data structures'],
    concurrency: null,
    async: null,
    goroutines: null,
    channels: null,
    linq: null,
    unity: null,
    blocks: null,
    modules: null,
    metaprogramming: null,
    optionals: null,
    protocols: null,
    closures: null,
    streams: null,
    jvm: null,
    dotnet: null,
    testing: null,
    packages: null,
    systems: null,
    structs: ['implementation'],
    delegates: null,
    events: null,
    gems: null,
    decorators: null,
    comprehensions: null,
    generators: null
  };
  const provider = {
    id: 'codeforces',
    name: 'Codeforces',
    supports: criteria => criteria.language !== 'html' &&
      (!criteria.language || ['c', 'cpp', 'java', 'python', 'javascript', 'go', 'ruby', 'csharp', 'swift'].includes(criteria.language)),
    async fetchQuestions(criteria = {}) {
      let problems = cachedProblems;
      if (!problems || Date.now() - cachedAt > 600000) {
        const delay = Math.max(0, 2000 - (Date.now() - lastRequestAt));
        if (delay) await new Promise(resolve => setTimeout(resolve, delay));
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 12000);
        lastRequestAt = Date.now();
        try {
          const response = await fetch('https://codeforces.com/api/problemset.problems', {
            signal: controller.signal,
            headers: { Accept: 'application/json' }
          });
          if (response.status === 429) throw new Error('Rate limited by Codeforces');
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const payload = await response.json();
          if (payload.status !== 'OK') throw new Error(payload.comment || 'Codeforces API error');
          problems = payload.result.problems || [];
          cachedProblems = problems;
          cachedAt = Date.now();
        } finally {
          clearTimeout(timeout);
        }
      }
      const tags = topicTags[criteria.topic] || [];
      if (!Object.prototype.hasOwnProperty.call(topicTags, criteria.topic) || tags === null) return [];
      const wantedDifficulty = String(criteria.level || '').toLowerCase();
      return problems
        .filter(problem => !tags.length || (Array.isArray(problem.tags) &&
          problem.tags.some(tag => tags.includes(tag.toLowerCase()))))
        .filter(problem => this.matchesDifficulty(problem, wantedDifficulty))
        .map(problem => ({
          id: `codeforces:${problem.contestId}${problem.index}`,
          title: problem.name,
          statement: 'This endpoint provides problem metadata only. It does not expose the complete statement, constraints, examples or official test cases. Open the attributed source to read the full problem.',
          language: criteria.language || 'python',
          topic: criteria.topic || (problem.tags[0] || 'Problem solving'),
          difficulty: Number.isFinite(problem.rating) ? this.ratingDifficulty(problem.rating) : 'unrated',
          constraints: [],
          examples: [],
          testCases: [],
          source: 'Codeforces',
          sourceUrl: `https://codeforces.com/contest/${problem.contestId}/problem/${problem.index}`,
          license: 'Source terms apply; verify reuse rights',
          runnable: false,
          metadataOnly: true,
          rating: Number.isFinite(problem.rating) ? problem.rating : null,
          tags: problem.tags || [],
          attribution: `Codeforces problem ${problem.contestId}${problem.index}`
        }));
    },
    matchesDifficulty(problem, level) {
      if (!level) return true;
      const rating = problem.rating;
      if (!Number.isFinite(rating)) return false;
      if (level === 'beginner' || level === 'foundation') return rating < 1200;
      if (level === 'intermediate') return rating >= 1200 && rating < 1600;
      if (level === 'advanced') return rating >= 1600 && rating < 2200;
      return rating >= 2200;
    },
    ratingDifficulty(rating) {
      if (rating < 1200) return 'beginner';
      if (rating < 1600) return 'intermediate';
      if (rating < 2200) return 'advanced';
      return 'expert';
    }
  };
  window.CodePracticeProviders.register(provider);
})();

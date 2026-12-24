window.LEARNING_CURRICULA = [
  {
    languageId: 'javascript',
    stages: [
      {
        id: 'beginner',
        title: 'Beginner',
        topics: [
          {
            id: 'functions',
            title: 'Functions & Return Values',
            description: 'Build small functions that transform values and return useful results.',
            difficulty: 'beginner',
            masterySuccessesRequired: 2,
            missions: [
              {
                challengeId: 'js-beginner-functions-double-signal',
                providerId: 'curated-seed',
                providerChallengeId: 'js-beginner-functions-double-signal',
                title: 'Double the Signal',
                description: 'Implement solution(power) so it returns twice the supplied power value.',
                language: 'javascript',
                topicId: 'functions',
                difficulty: 'beginner',
                tags: ['functions', 'parameters', 'return-values'],
                examples: [
                  { input: [4], output: 8 },
                  { input: [0], output: 0 }
                ],
                constraints: ['power is a finite number.'],
                starterCode: 'function solution(power) {\n  // Return twice the power.\n}',
                entryFunction: 'solution',
                visibleTestCases: [
                  { input: [4], expected: 8, description: 'Doubles a positive value' },
                  { input: [0], expected: 0, description: 'Handles zero' },
                  { input: [-3], expected: -6, description: 'Handles a negative value' }
                ],
                hiddenTestCaseReference: null,
                validationMethod: 'javascript-worker-tests',
                hints: [
                  'A function can calculate a value and return it to its caller.',
                  'Use the parameter named power in a multiplication expression.',
                  'Return power multiplied by 2.'
                ],
                explanation: 'The function returns power * 2. Returning the result makes it available to the caller and to the test runner.',
                sourceUrl: null,
                license: 'GLITCH-RUNNER-ORIGINAL',
                attribution: 'GLITCH-RUNNER Phase 3A sample',
                createdAt: '2026-12-02T00:00:00.000Z',
                updatedAt: '2026-12-02T00:00:00.000Z',
                rewards: { xp: 40, coins: 15 }
              },
              {
                challengeId: 'js-beginner-functions-clamp-shields',
                providerId: 'curated-seed',
                providerChallengeId: 'js-beginner-functions-clamp-shields',
                title: 'Clamp the Shield',
                description: 'Implement solution(value, minimum, maximum) so the result stays within the supplied bounds.',
                language: 'javascript',
                topicId: 'functions',
                difficulty: 'beginner',
                tags: ['functions', 'parameters', 'conditions'],
                examples: [
                  { input: [12, 0, 10], output: 10 },
                  { input: [5, 0, 10], output: 5 }
                ],
                constraints: ['minimum is less than or equal to maximum.'],
                starterCode: 'function solution(value, minimum, maximum) {\n  // Keep value within the inclusive bounds.\n}',
                entryFunction: 'solution',
                visibleTestCases: [
                  { input: [12, 0, 10], expected: 10, description: 'Clamps above the maximum' },
                  { input: [-2, 0, 10], expected: 0, description: 'Clamps below the minimum' },
                  { input: [5, 0, 10], expected: 5, description: 'Preserves an in-range value' }
                ],
                hiddenTestCaseReference: null,
                validationMethod: 'javascript-worker-tests',
                hints: [
                  'Compare the input value with both bounds.',
                  'Math.min can enforce the upper bound; Math.max can enforce the lower bound.',
                  'Return Math.max(minimum, Math.min(maximum, value)).'
                ],
                explanation: 'First cap the value at maximum, then raise it to minimum if necessary. Values already inside the inclusive range remain unchanged.',
                sourceUrl: null,
                license: 'GLITCH-RUNNER-ORIGINAL',
                attribution: 'GLITCH-RUNNER Phase 3A sample',
                createdAt: '2026-12-02T00:00:00.000Z',
                updatedAt: '2026-12-02T00:00:00.000Z',
                rewards: { xp: 50, coins: 20 }
              }
            ]
          }
        ]
      }
    ]
  }
];

# GLITCH-RUNNER

This is the gamified coding platform.

## Run locally

Open `index.html` in a modern browser. The original Learning dashboard, MCQ Practice, curated coding questions, and isolated HTML preview run locally.

## Coding Practice bank

The first-party bank contains **36 distinct complete question records**: 30 console-programming problems and 6 HTML/web challenges. The 20 added Phase 3D problems include statements, input/output formats, constraints, examples, language starter scaffolds, and sample/hidden test cases. The nine compiled languages share the console problem set, with language-specific topic mappings and starter code. This is a finite bank; it is not an unlimited question source. Topic coverage remains incomplete: HTML has at least one mapping for each of its 15 topics, while the compiled-language taxonomy coverage is JavaScript 11/25, Python 11/23, C 10/20, Java 12/23, C++ 11/23, C# 11/24, Go 11/23, Ruby 12/23, and Swift 11/24. These are counts of topics represented at least once, not guarantees of a question for every difficulty within each topic.

Codeforces' public `problemset.problems` API was reachable on 2026-12-07, but returns metadata such as names, tags, and ratings rather than complete statements or test cases. Codewars API v1 documentation describes public challenge descriptions and language metadata, but not judging test cases; its own documentation describes the API as minimal and inconsistent. Neither source is used as a complete question provider. No external problem content is copied into the local bank. The bank is labeled `GLITCH-RUNNER-ORIGINAL`; the project does not grant rights to third-party material.

Sources checked:

- [Codeforces problemset API](https://codeforces.com/api/problemset.problems)
- [Codewars API v1 documentation](https://dev.codewars.com/)

The provider registry aggregates complete-question providers, filters incomplete records, deduplicates stable IDs and complete problem content, caches results for five minutes, and reports provider failures. New providers must explicitly declare complete-question support and supply usable examples, starter code, test cases, and licensing/attribution metadata. Metadata-only sources remain excluded from complete-question requests.

## Code execution

Non-HTML code is sent to Judge0 CE; HTML is rendered in a sandboxed browser frame and checked locally. Do not submit secrets or personal data. This repository has no backend service, so there is no configured server-side proxy or private Judge0 credential. By default, the browser uses the public `https://ce.judge0.com` community instance without sending an API key.

The Judge0 `/languages` catalogue was fetched on 2026-12-07. The adapter discovers and selects the highest listed matching runtime at request time:

| Project language | Observed Judge0 runtime | ID |
| --- | --- | ---: |
| JavaScript | Node.js 22.08.0 | 102 |
| Python | Python 3.14.0 | 113 |
| C | GCC 14.1.0 | 103 |
| C++ | GCC 14.1.0 | 105 |
| Java | JDK 17.0.6 | 91 |
| C# | Mono 6.6.0.161 | 51 |
| Go | 1.23.5 | 107 |
| Ruby | 2.7.0 | 72 |
| Swift | 5.2.3 | 83 |
| HTML | Not a Judge0 runtime | — |

These are observed catalogue IDs, not a claim that code execution has been live-tested for every language. No Judge0 submissions were made during Phase 3D. A prior user-reported JavaScript submission succeeded; the other eight compiled languages remain live-unverified.

Deployments that need a private Judge0 credential can set a same-origin proxy route before `js/learning/judge0Provider.js` loads:

```html
<script>
  window.GLITCH_RUNNER_JUDGE0_CONFIG = { endpoint: '/api/judge0' };
</script>
```

The route must proxy `GET /languages` and `POST /submissions` using the standard Judge0 JSON contract and keep all credentials server-side. The frontend rejects cross-origin endpoints and credential fields. **The proxy itself is not included in this static HTML/CSS/Vanilla JavaScript repository**; public CE remains the default until a deployment supplies a backend route.

The execution adapter applies request timeouts, resource limits, runtime selection, and explicit handling for compilation errors, runtime errors, time limits, rate limits, forbidden requests, and provider failures. Its local automated tests use mocked responses; they are not substitutes for live runtime verification.

## Coding progress and rewards

Attempts, accepted attempts, solved status, and accuracy are saved additively under `codingPracticeProgress`, separately from MCQ and campaign progress. Failed persistence rolls back the progress update. Coding Practice currently awards no XP or coins: no coding-specific reward schedule exists, and the existing campaign reward method updates campaign progress, so it is not reused for coding attempts.

## Optional AI question source

AI question generation is off unless a same-origin backend endpoint is configured before `js/learning/aiQuestionProvider.js` loads:

```html
<script>
  window.GLITCH_RUNNER_AI_PROVIDER_CONFIG = {
    endpoint: '/api/coding-questions/generate'
  };
</script>
```

The endpoint must accept a same-origin JSON `POST` containing `language`, `difficulty`, and `topic`, then return `{ "questions": [...] }` using the complete-question schema. The adapter validates required statement/format/constraint/example/starter-code/test-case fields, criterion matches, and sample/example consistency; it labels accepted questions AI-generated and rejects duplicates. These structural checks cannot prove that generated test cases are semantically correct, so the backend should independently execute or review generated cases before returning them. Do not put AI credentials in browser configuration. No AI backend or credentials are included in this repository.

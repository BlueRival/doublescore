# Add a feature or change a function

1. Take or open the issue, then make a branch from `main` named `<issue number>-<short name>`.
2. Write the test first, in `test/unit/<function>.test.ts`, and see it fail. Add a property to
   `test/unit/properties.test.ts` when the function takes arbitrary data.
3. Change the code in `src`. The rules in CONTRIBUTING.md "Build and test" hold: no `any`, no `unknown`, no type assertion, no `!`
   after a value, and no function that calls itself. Walk nested data with an explicit stack, as `src/walk.ts` does.
4. A change to a public type: add a use to `test/consumer/use.cts` and `test/consumer/use.mts`, and a wrong use that
   must not compile to `test/consumer/misuse/misuse.mts`, marked `// does not compile:`.
5. Update the function's section in README.md, and its example on the home page in `site/pages/overview/examples`
   when that folder exists. Each example prints exactly its `// ` lines.
6. Run the five commands in AGENTS.md. Each kind of coverage stays at 90 percent or more; commit the updated `.github/metrics.json`.
7. Open a draft pull request. Scope: `minor` for a new function or option, `major` when existing code can break.

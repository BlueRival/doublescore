# Fix a bug

1. Reproduce the report with the shortest program, on the versions it names.
2. Write a test in `test/unit/<function>.test.ts` that fails the same way, before any fix.
3. Find the first wrong decision in the code, and fix it there. Do not add a special case where the fault only
   shows.
4. When the bug comes from a kind of input, add that kind to the generators in `test/unit/properties.test.ts`.
5. Run the five commands in AGENTS.md.
6. Open a draft pull request with scope `revision`, and a change log item that starts with `Fixed:`.
7. A security fix that also applies to 1.x is made on `main_v1` too, in its own pull request. See SECURITY.md for the
   supported versions.

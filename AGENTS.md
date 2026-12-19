# doublescore

Home page: https://bluerival.com/oss/doublescore. The `homepage` field of `package.json` and the README link to it.

README.md says how to work on this repository and how a change is released: see "Contribute" and "Releases" there.

- `site` is the folder of the home page. Its examples run in `npm run test:real`. A change to what a function does
  updates them in the same pull request.
- Never edit `CHANGELOG.md` or `site/pages/overview/history.md`: the release bot writes them from the `## Change log`
  section of the pull request.

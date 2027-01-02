# SchoolOS

Expo app for iOS and Android. `landing/` is a separate Astro site with its own dependencies and scripts.

- **Planning:** first read the Trilium note `uyKzXfOgdObK` (plans, deadlines, school documents).
- **Changing a feature, screen, data field or technical choice:** update the product specification in Trilium (`pbKcQMNPvn4N`) in the same task. Link to other notes instead of copying them.
- **Using an Expo, EAS or React Native API:** look it up in `https://docs.expo.dev/versions/v<major>.0.0/` (major version of `expo` in `package.json`) or <https://docs.expo.dev/llms.txt>. Prefer Expo modules over third-party libraries.
- **App text:** German, in `src/i18n/de/`, used as `t.<area>.<key>` from `@/i18n`. Dynamic text is a catalog function returning the whole sentence, with plurals through `countOf`.
- **Landing page text:** German, directly in `landing/src/`.
- **Naming domain concepts:** use the terms in `GLOSSARY.md`.
- **Finishing a change, committing or opening a pull request:** follow `CONTRIBUTING.md`.

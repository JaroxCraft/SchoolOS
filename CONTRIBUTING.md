# Contributing

## Pull requests

`master` only changes through pull requests, merged with squash. A pull request needs these checks
to pass (`.github/workflows/ci.yml`), and its review threads resolved:

| Check      | What it runs                                                                |
| ---------- | --------------------------------------------------------------------------- |
| `pr-title` | The title follows Conventional Commits (see below)                          |
| `app`      | `bun run format:check`, `bun run lint`, `bun run typecheck`, `bun run test` |
| `landing`  | Prettier, `bun run check` and `bun run build` in `landing/`                 |
| CodeRabbit | The automated review                                                        |

Run the `app` checks locally before pushing. Merged branches are deleted.

## Commits and pull request titles

The squash commit takes the title of the pull request, and Release Please turns these titles into
[CHANGELOG.md](CHANGELOG.md), the GitHub release and the TestFlight notes for the testers. So the
title follows [Conventional Commits](https://www.conventionalcommits.org) and describes the change
for someone using the app:

```text
<type>(<scope>): <what changes, in English, lower case, no period>
```

| Type                                                        | In the changelog | Version |
| ----------------------------------------------------------- | ---------------- | ------- |
| `feat`                                                      | Features         | minor   |
| `fix`                                                       | Bug Fixes        | patch   |
| `perf`                                                      | Performance      | patch   |
| `revert`                                                    | Reverts          | patch   |
| `docs`, `refactor`, `test`, `build`, `ci`, `chore`, `style` | hidden           | none    |

A `!` after the type or scope (`feat(db)!: …`) marks a breaking change and raises the major
version. The scope is the area in lower case, e.g. `agenda`, `timetable`, `entries`, `settings`,
`notifications`, `db`, `release`, `deps`. Changes only in `landing/` never reach the app's
changelog; they deploy on their own.

## Releases

Merging the release pull request of Release Please releases the app; see
[Releases in the README](README.md#releases). Version numbers are never changed by hand.

Release Please opens its pull request with the built-in token, which starts no workflow, so its
required checks are missing until you start them: when you want to release, run CI by hand on its
branch (Actions → CI → Run workflow, branch `release-please--branches--master--components--schoolos`,
or `gh workflow run ci.yml --ref release-please--branches--master--components--schoolos`), then
merge it once the checks pass. Keep **Allow GitHub Actions to create and approve pull requests**
enabled under Settings → Actions → General.

## Dependencies

Dependabot (`.github/dependabot.yml`) proposes weekly updates of the tooling, the landing page and
the GitHub Actions. Expo and React Native packages follow the Expo SDK: every week
`.github/workflows/expo-updates.yml` opens a pull request with `bun update expo` and
`bunx expo install --fix` and starts CI on it, and opens an issue when a new SDK is out. SDK
upgrades are done by hand.

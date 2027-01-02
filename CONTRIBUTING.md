# Contributing

See the [README](README.md#development) for setup.

## Pull requests

Before pushing, run the checks for what you changed:

```sh
# App
bun run check

# Landing page, in landing/
bun run check && bun run build
```

Pull requests are squash-merged into the main branch once CI and CodeRabbit pass and all review threads are resolved.

Titles follow [Conventional Commits](https://www.conventionalcommits.org) and become the changelog and TestFlight notes. Describe the change for users, in lowercase English without a final period:

```text
fix(timetable): show classes in the correct time zone
```

`feat` releases a minor version, `fix`, `perf` and `revert` a patch, and `!` (`feat!:`) a major. Other types and changes only in `landing/` don’t release the app.

## App releases

[Release Please](https://github.com/googleapis/release-please) maintains a release pull request with the version and changelog; don’t edit either by hand. To release:

1. Start the checks on the pull request, which don’t run by themselves:

   ```sh
   gh workflow run ci.yml --ref release-please--branches--master--components--schoolos
   gh workflow run pr-title.yml --ref release-please--branches--master--components--schoolos
   ```

2. Merge it. [EAS](.eas/workflows/release.yml) uploads the iOS build to TestFlight and publishes the GitHub release with the Android APK. If the Android build fails, the release stays a draft: rerun the job.
3. Add the build to the external TestFlight group in App Store Connect.

JavaScript-only changes can ship over the air with the [update workflow](.eas/workflows/update.yml). It reaches both TestFlight and APK users, because the EAS channels `production` and `preview` both point to the `production` branch. Native changes need a release.

## Landing page deployment

Cloudflare Workers Builds deploys every push to `master`. The redirects `/beta` (TestFlight), `/apk` and `/android` (latest APK) are Redirect Rules in the `jarox.dev` Cloudflare zone, not in this repository.

## Dependencies

Dependabot and the weekly [Expo updates](.github/workflows/expo-updates.yml) open pull requests. Only Expo SDK upgrades are manual.

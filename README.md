# SchoolOS

A school planner for iOS and Android: timetable, homework and exams in one app. Works offline, without an account.

[Website](https://schoolos.jarox.dev) · [Install](https://schoolos.jarox.dev/installieren/) · [Feedback](https://schoolos.jarox.dev/feedback/) · [Changelog](CHANGELOG.md)

## Development

Requires [bun](https://bun.sh) and [Node.js](https://nodejs.org).

```sh
bun install
bun run start
```

Built with [Expo](https://expo.dev), [Expo UI](https://docs.expo.dev/versions/latest/sdk/ui/) and [Drizzle](https://orm.drizzle.team) on SQLite. After changing `src/db/schema.ts`, run `bun run db:generate`.

## Landing page

[schoolos.jarox.dev](https://schoolos.jarox.dev) is an [Astro](https://astro.build) site in `landing/`:

```sh
cd landing
bun install
bun run dev
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for checks, pull requests and releases, and [GLOSSARY.md](GLOSSARY.md) for domain terms.

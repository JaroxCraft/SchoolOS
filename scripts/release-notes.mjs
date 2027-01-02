// Prints the notes for the testers of a release tag (`node scripts/release-notes.mjs v1.2.3`): the
// changelog that Release Please wrote into the GitHub release, as plain text for TestFlight's
// "What to Test". Prints nothing if the release has no text. Runs in the EAS workflows on Node.
import { pathToFileURL } from "node:url";

const API = "https://api.github.com/repos/JaroxCraft/SchoolOS/releases";
// TestFlight takes at most 4000 characters
const MAX_LENGTH = 4000;

// "## [1.4.0](…) (2026-12-14)" / "### Features" / "* **agenda:** filter by subject ([#70](…)) ([3c135f9](…))"
// become "Features" / "- agenda: filter by subject"
export function testerNotes(body) {
  return body
    .split(/\r?\n/)
    .filter((line) => !/^##\s/.test(line))
    .map((line) =>
      line
        .replace(/^###\s+/, "")
        .replace(/\s*\(\[[^\]]*\]\([^)]*\)(, \[[^\]]*\]\([^)]*\))*\)/g, "")
        .replace(/\*\*([^*]+):\*\*/, "$1:")
        .replace(/^\* /, "- ")
        .trimEnd()
    )
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, MAX_LENGTH);
}

async function findRelease(tag, token) {
  if (token) {
    // Draft releases are only listed for a token that may write to the repository, and the
    // release stays a draft until release.yml has attached the APK
    const response = await fetch(`${API}?per_page=30`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.ok) return (await response.json()).find((release) => release.tag_name === tag);
  }
  // Without a token, or one GitHub rejects, only a published release can be read
  const response = await fetch(`${API}/tags/${tag}`);
  return response.ok ? response.json() : undefined;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const tag = process.argv[2];
  const release = await findRelease(tag, process.env.GITHUB_RELEASE_TOKEN);
  process.stdout.write(testerNotes(release?.body ?? ""));
}

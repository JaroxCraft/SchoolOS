import { existsSync } from "fs";
import { resolve } from "path";

import type { ConfigContext, ExpoConfig } from "expo/config";

// Release builds get the git tag (e.g. "v1.2.3") via APP_VERSION from the
// EAS workflow. Everywhere else the version from app.json is used.
function versionFromTag(tag: string | undefined): string | undefined {
  if (!tag) return undefined;
  const version = tag.replace(/^v/, "");
  if (!/^\d+\.\d+\.\d+$/.test(version)) {
    throw new Error(`APP_VERSION "${tag}" is not a version tag like v1.2.3`);
  }
  return version;
}

// The notification sound is bundled only if its file exists (see assets/sounds/README.md): the
// expo-notifications plugin fails the prebuild for a listed file that is missing. The app learns
// the name through `extra.reminderSound` and plays the default sound without it.
const REMINDER_SOUND = "reminder.wav";
const REMINDER_SOUND_PATH = `assets/sounds/${REMINDER_SOUND}`;

function withReminderSound(config: ExpoConfig): ExpoConfig {
  if (!existsSync(resolve(__dirname, REMINDER_SOUND_PATH))) return config;
  return {
    ...config,
    plugins: config.plugins?.map((plugin) =>
      Array.isArray(plugin) && plugin[0] === "expo-notifications"
        ? [plugin[0], { ...plugin[1], sounds: [`./${REMINDER_SOUND_PATH}`] }]
        : plugin
    ),
    extra: { ...config.extra, reminderSound: REMINDER_SOUND },
  };
}

export default ({ config }: ConfigContext): ExpoConfig =>
  withReminderSound({
    ...(config as ExpoConfig),
    version: versionFromTag(process.env.APP_VERSION) ?? config.version,
  });

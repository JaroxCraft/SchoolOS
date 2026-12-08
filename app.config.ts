import { existsSync } from "fs";
import { resolve } from "path";

import type { ConfigContext, ExpoConfig } from "expo/config";

import {
  NOTIFICATION_EVENTS,
  type NotificationSounds,
  SOUND_DIR,
  soundFileName,
} from "./src/lib/notification-sounds.ts";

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

// Notification sounds are bundled file by file, only those that exist (see
// assets/sounds/README.md): the expo-notifications plugin fails the prebuild for a listed file
// that is missing. The app learns which events have a sound through `extra.notificationSounds`
// and plays the default sound for the others.
function withNotificationSounds(config: ExpoConfig): ExpoConfig {
  const sounds: NotificationSounds = {};
  for (const event of NOTIFICATION_EVENTS) {
    const file = soundFileName(event);
    if (existsSync(resolve(__dirname, SOUND_DIR, file))) sounds[event] = file;
  }
  const files = Object.values(sounds).map((file) => `./${SOUND_DIR}/${file}`);
  if (files.length === 0) return config;
  return {
    ...config,
    plugins: config.plugins?.map((plugin) =>
      Array.isArray(plugin) && plugin[0] === "expo-notifications"
        ? [plugin[0], { ...plugin[1], sounds: files }]
        : plugin
    ),
    extra: { ...config.extra, notificationSounds: sounds },
  };
}

export default ({ config }: ConfigContext): ExpoConfig =>
  withNotificationSounds({
    ...(config as ExpoConfig),
    version: versionFromTag(process.env.APP_VERSION) ?? config.version,
  });

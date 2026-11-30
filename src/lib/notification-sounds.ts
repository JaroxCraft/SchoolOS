// Imported by app.config.ts (as ".ts": Expo loads it without resolving extensions or the "@/"
// alias), so it imports nothing from the app.

// The kinds of notification, each with the base name of its recorded sound in assets/sounds
// (lowercase letters, digits and underscores: Android takes it as a resource name). A new event
// is one entry here plus its channel texts in the catalog (t.notifications.channels).
export const NOTIFICATION_SOUND_NAMES = {
  summary: "reminder_summary",
  second: "reminder_second",
} as const;

export type NotificationEvent = keyof typeof NOTIFICATION_SOUND_NAMES;

export const NOTIFICATION_EVENTS = Object.keys(NOTIFICATION_SOUND_NAMES) as NotificationEvent[];

export const SOUND_DIR = "assets/sounds";

export function soundFileName(event: NotificationEvent): string {
  return `${NOTIFICATION_SOUND_NAMES[event]}.wav`;
}

export function isNotificationEvent(value: unknown): value is NotificationEvent {
  return typeof value === "string" && value in NOTIFICATION_SOUND_NAMES;
}

// The sound files that exist, by event; set by app.config.ts as `extra.notificationSounds`
export type NotificationSounds = Partial<Record<NotificationEvent, string>>;

export function parseNotificationSounds(extra: unknown): NotificationSounds {
  const sounds: NotificationSounds = {};
  if (typeof extra !== "object" || extra === null) return sounds;
  for (const event of NOTIFICATION_EVENTS) {
    const file = (extra as Record<string, unknown>)[event];
    if (typeof file === "string" && file !== "") sounds[event] = file;
  }
  return sounds;
}

// The channel a sound belongs to is fixed once it exists, so an event has one channel for the
// default sound and another for the recorded one: a file added later needs a new channel.
const CHANNEL_PREFIX = "reminders_";
const channelIdOf = (event: NotificationEvent, custom: boolean) =>
  `${CHANNEL_PREFIX}${event}${custom ? "_sound" : ""}`;

// The single channel of the first release, for all notifications
const LEGACY_CHANNEL_IDS = ["reminders"];

export function channelIdFor(event: NotificationEvent, sounds: NotificationSounds): string {
  return channelIdOf(event, event in sounds);
}

// Every channel this app may have created earlier and no longer uses
export function obsoleteChannelIds(sounds: NotificationSounds): string[] {
  const inUse = new Set(NOTIFICATION_EVENTS.map((event) => channelIdFor(event, sounds)));
  return [
    ...LEGACY_CHANNEL_IDS,
    ...NOTIFICATION_EVENTS.flatMap((event) => [
      channelIdOf(event, false),
      channelIdOf(event, true),
    ]),
  ].filter((id) => !inUse.has(id));
}

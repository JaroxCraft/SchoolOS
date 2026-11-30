# Notification sounds

One recorded sound per kind of notification. Drop the files here with exactly these names; the
next native build bundles every file that exists (`app.config.ts` hands them to the
`expo-notifications` plugin). A notification without its file plays the default system sound,
the others play theirs; without any file the app builds and runs as before.

| File                   | Played for                                                                       |
| ---------------------- | -------------------------------------------------------------------------------- |
| `reminder_summary.wav` | Daily summary: after the last lesson, or at a fixed time on days without lessons |
| `reminder_second.wav`  | Second reminder: in the evening while something is still open                    |

The list lives in `src/lib/notification-sounds.ts`. A new kind of notification is one entry
there plus its Android channel texts in `src/i18n/de/notifications.ts`; its file name is the
entry's name plus `.wav`.

- **Names:** lowercase letters, digits and underscores only (Android takes the file name as a
  resource name), extension `.wav`.
- **Format:** WAV, linear PCM (16 bit), mono or stereo, at most 30 seconds. iOS plays only
  AIFF, WAV and CAF (no MP3) and falls back to the default sound for longer files.
- **Rebuild:** a new or changed file needs a new native build (`eas build`), not just an update.

Android keeps the sound of a notification channel once it exists, so every kind of notification
has its own channel, and another one for the recorded sound than for the default sound (see
`src/lib/notifications.ts`). Channels that are no longer in use are deleted. Users who switched
off the channel of a kind of notification have to switch it on again once after its file is
added.

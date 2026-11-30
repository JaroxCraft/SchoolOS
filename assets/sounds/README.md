# Notification sound

Drop the recorded reminder sound here as `reminder.wav`. The next native build bundles it
(`app.config.ts` hands it to the `expo-notifications` plugin) and reminders play it instead of
the system sound. Without the file the app builds and uses the default sound.

- **Name:** exactly `reminder.wav`. Android takes the file name as a resource name, so it must be
  lowercase letters, digits and underscores only.
- **Format:** WAV, linear PCM (16 bit), mono or stereo, at most 30 seconds. iOS plays only
  AIFF, WAV and CAF (no MP3) and falls back to the default sound for longer files.
- **Rebuild:** a new or changed file needs a new native build (`eas build`), not just an update.

Android keeps a channel's sound once it exists, so the app uses a separate channel for the custom
sound (see `src/lib/notifications.ts`). Users who already switched the old channel off have to
switch the new one on again once.

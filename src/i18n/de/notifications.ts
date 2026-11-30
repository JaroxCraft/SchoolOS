export const notifications = {
  // One Android channel per kind of notification (see src/lib/notification-sounds.ts); shown in
  // the notification settings of the app
  channels: {
    summary: {
      name: "Tageszusammenfassung",
      description: "Was bis zum nächsten Schultag fällig ist, nach der letzten Lektion",
    },
    second: {
      name: "Zweite Erinnerung",
      description: "Am Abend, solange noch etwas offen ist",
    },
  },
  // Sent from the development tools in the settings when nothing is scheduled
  test: {
    title: "Testmitteilung",
    body: "Gerade ist keine Erinnerung geplant.",
  },
  // Title: the school day the entries are due by, "Morgen" or its weekday ("Montag")
  title: ({ isTomorrow, weekday }: { isTomorrow: boolean; weekday: string }) =>
    isTomorrow ? "Morgen" : weekday,
  // The last line when there are too many entries for one notification
  more: (count: number) => `und ${count} weitere`,
};

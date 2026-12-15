export const settings = {
  title: "Einstellungen",
  school: {
    title: "Schule",
  },
  // Sharing the timetable, the backup and importing either
  files: {
    title: "Teilen und Backup",
    footer:
      "«Stundenplan teilen» schickt deiner Klasse Lektionenraster, Fächer, Lehrpersonen und Stundenplan, damit niemand alles von Hand erfassen muss; Einträge und Noten bleiben privat. «Backup sichern» sichert alle Daten, zum Beispiel für ein neues Gerät. «Datei importieren» nimmt beide Dateien auf, nur SchoolOS-Dateien (JSON), keine PDFs oder Bilder.",
  },
  notifications: {
    title: "Mitteilungen",
    reminders: "Erinnerungen",
    secondReminder: "Zweite Erinnerung",
    // When the summary comes on days without lessons; the footer explains the summary
    noLessonSummary: "An freien Tagen",
    // `time`: when the summary comes on days without lessons, e.g. "16:00"
    footerOn: ({ minutes, time }: { minutes: number; time: string }) =>
      `${minutes} Minuten nach der letzten Lektion kommt eine Zusammenfassung von allem, was bis zum nächsten Schultag ansteht: Hausaufgaben, Prüfungen, Präsentationen, Abgaben und andere Einträge. An freien Tagen kommt sie um ${time}. Die zweite Erinnerung wiederholt das am Abend, solange noch etwas offen ist.`,
    footerDenied:
      "Mitteilungen sind für SchoolOS in den Systemeinstellungen ausgeschaltet. Beim Einschalten öffnen sich die Einstellungen, um sie zu erlauben.",
    footerOff: "Keine Erinnerungen an Hausaufgaben, Prüfungen und andere Einträge.",
  },
  info: {
    title: "Info",
  },
  // TEMPORARY: compares the looks of overdue entries and those due tomorrow
  rowVariants: {
    title: "Test: Zeilen-Varianten",
    entry: "Varianten für überfällig und morgen",
    styles: {
      symbol: "A · Symbol und «Überfällig», morgen fett",
      ring: "B · Roter Kreis, morgen fett",
      pill: "C · Kapsel rechts",
      outline: "D · Umrandetes Datum",
      tag: "E · Rot gefülltes Datum, morgen umrandet",
    },
    samples: {
      overdue: "Unité 5 lernen",
      tomorrow: "Vokabeln Unit 3",
      later: "Konsum-Plakat",
      yellow: "Binomische Formeln",
    },
    footer:
      "Vorübergehend, zum Vergleichen. Je Variante: überfällig (rotes Fach), morgen, später, morgen mit gelbem Fach. Der rote Kreis (B) gibt es nur auf iOS.",
  },
  // Only shown in development builds
  developer: {
    title: "Entwicklung: Erinnerungen",
    nothingScheduled: "Keine Mitteilungen geplant",
    // When a scheduled notification is sent: "Mo, 16. Nov., 18:00"
    sendsAt: ({ date, time }: { date: string; time: string }) => `${date}, ${time}`,
    sendsNow: "Gleich",
    sendNext: "Nächste in 10 s senden",
    refresh: "Liste aktualisieren",
    footer:
      "Nur in der Entwicklung sichtbar. Die Kopie kommt nach 10 Sekunden, auch bei offener App; zum Prüfen des Antippens die App vorher in den Hintergrund schicken. Jede Änderung der Daten plant neu und verwirft die Kopie.",
  },
  about: {
    title: "Über SchoolOS",
    links: "Links",
    website: "Website",
    feedback: "Feedback",
    technicalInfo: "Technische Infos",
    copyInfo: "Infos kopieren",
    copied: "Kopiert ✓",
    reset: "App zurücksetzen",
    resetFooter: "Löscht alle Daten auf diesem Gerät. Die App ist danach wie frisch installiert.",
    resetConfirm: {
      title: "App zurücksetzen?",
      message:
        "Stundenplan, Fächer, Lehrpersonen, Einträge, Noten und Einstellungen werden gelöscht. Sichere vorher ein Backup, wenn du die Daten behalten möchtest.",
      confirm: "Zurücksetzen",
    },
  },
  // The technical infos in "About SchoolOS", also copied as text
  appInfo: {
    // A value that is not known
    unknown: "–",
    version: (version: string) => `Version ${version}`,
    versionWithBuild: ({ version, build }: { version: string; build: string }) =>
      `Version ${version} (${build})`,
    // The app runs in Expo Go or another development client
    versionInDevelopment: (version: string) => `Version ${version} · Entwicklung`,
    rows: {
      version: "Version",
      build: "Build",
      update: "Update",
      channel: "Channel",
      runtime: "Runtime",
      system: "System",
    },
    updateInactive: "Nicht aktiv",
    updateEmbedded: "Im Build enthalten",
    // `id`: the start of the update ID, `date`: when it was published
    updateWithDate: ({ id, date }: { id: string; date: string }) => `${id} · ${date}`,
    // A line of the copied text: "Version: 1.2.0"
    copyLine: ({ label, value }: { label: string; value: string }) => `${label}: ${value}`,
  },
  privacy: {
    title: "Datenschutz",
    sections: [
      {
        title: "Deine Daten",
        text: "Stundenplan, Einträge und Noten werden nur auf deinem Gerät gespeichert. Es gibt kein Konto und keine Cloud.",
      },
      {
        title: "Mitteilungen",
        text: "Erinnerungen werden auf dem Gerät geplant. Dafür werden keine Daten an einen Server gesendet.",
      },
      {
        title: "Teilen und Backups",
        text: "Daten verlassen dein Gerät nur, wenn du eine Datei teilst (Stundenplan teilen oder Backup sichern). Sie geht dann über das Teilen-Menü an wen oder wohin du wählst.",
      },
      {
        title: "App-Updates",
        text: "Die App sucht bei Expo (Server in den USA) nach Updates. Dabei werden eine zufällige Installations-ID (EAS-Client-ID), die App-Version und die Plattform übertragen sowie, wie bei jeder Verbindung, deine IP-Adresse. Inhalte aus der App werden nie gesendet.",
      },
    ],
  },
};

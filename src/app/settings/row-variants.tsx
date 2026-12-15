import { FieldGroup } from "@expo/ui";
import { Stack } from "expo-router";

import { DUE_STYLES, EntryRow } from "@/components/entry-row";
import { FormList, SecondaryText } from "@/components/form-list";
import { usePeriods } from "@/db/queries";
import type { Entry, Subject } from "@/db/schema";
import { useNow } from "@/hooks/use-now";
import { t } from "@/i18n";
import { addDays } from "@/lib/dates";
import { SYSTEM_COLORS } from "@/lib/system-colors";

// TEMPORARY: the looks for overdue entries and those due tomorrow, side by side with sample
// entries that are not in the database. Goes once one look is chosen.
const texts = t.settings.rowVariants;

const SUBJECTS: Subject[] = [
  { id: -1, name: "RZG", abbreviation: "RZG", color: SYSTEM_COLORS.red, teacherId: null },
  { id: -2, name: "Französisch", abbreviation: "F", color: SYSTEM_COLORS.indigo, teacherId: null },
  { id: -3, name: "WAH", abbreviation: "WAH", color: SYSTEM_COLORS.green, teacherId: null },
  { id: -4, name: "Mathematik", abbreviation: "M", color: SYSTEM_COLORS.yellow, teacherId: null },
];

function sampleEntries(today: string): Entry[] {
  const entry = (id: number, title: string, days: number, subjectId: number): Entry => ({
    id,
    type: "homework",
    title,
    description: null,
    date: addDays(today, days),
    periodId: null,
    subjectId,
    completed: false,
    topic: null,
  });
  return [
    entry(-1, texts.samples.overdue, -2, -1),
    entry(-2, texts.samples.tomorrow, 1, -2),
    entry(-3, texts.samples.later, 3, -3),
    entry(-4, texts.samples.yellow, 1, -4),
  ];
}

export default function RowVariantsScreen() {
  const now = useNow();
  const periods = usePeriods();
  const entries = sampleEntries(now.date);

  return (
    <>
      <Stack.Title>{texts.title}</Stack.Title>
      <FormList>
        {DUE_STYLES.map((style) => (
          <FieldGroup.Section key={style} title={texts.styles[style]}>
            {entries.map((entry) => (
              <EntryRow
                key={entry.id}
                entry={entry}
                subject={SUBJECTS.find(({ id }) => id === entry.subjectId)}
                now={now}
                periods={periods}
                dueStyle={style}
              />
            ))}
          </FieldGroup.Section>
        ))}
        <FieldGroup.Section>
          <FieldGroup.SectionFooter>
            <SecondaryText>{texts.footer}</SecondaryText>
          </FieldGroup.SectionFooter>
        </FieldGroup.Section>
      </FormList>
    </>
  );
}

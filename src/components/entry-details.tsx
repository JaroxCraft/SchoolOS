import { FieldGroup, Text } from "@expo/ui";

import { DestructiveRow, DetailRow } from "@/components/rows";
import { SheetDetails } from "@/components/sheet-form";
import { SubjectDot } from "@/components/subject-dot";
import { TaskCheckbox } from "@/components/task-checkbox";
import type { Entry, Period, Subject } from "@/db/schema";
import { checkOffEntry } from "@/hooks/use-entry-placement";
import { useInk } from "@/hooks/use-ink";
import { useNow } from "@/hooks/use-now";
import { t } from "@/i18n";
import { confirmDelete, entryDeletion } from "@/lib/confirm-delete";
import { formatDate, relativeDay } from "@/lib/dates";
import { isDueTomorrow, isOverdue } from "@/lib/entry-status";
import { ENTRY_TYPE_INFO } from "@/lib/entry-types";
import { findById } from "@/lib/find";
import { periodLabel, periodNumber } from "@/lib/schedule";
import { NO_SUBJECT_COLOR } from "@/lib/subject-colors";
import { typography } from "@/lib/typography";

type EntryDetailsProps = {
  entry: Entry;
  subjects: Subject[];
  periods: Period[];
  onEdit: () => void;
};

// An entry as it opens from a list or a reminder, read-only; "Edit" turns the same sheet into its
// form. The sections follow those of the form, without the fields that are empty.
export function EntryDetails({ entry, subjects, periods, onEdit }: EntryDetailsProps) {
  const ink = useInk();
  const now = useNow();
  const overdue = isOverdue(entry, now, periods);
  const tomorrow = isDueTomorrow(entry, now.date);
  const info = ENTRY_TYPE_INFO[entry.type];
  const subject = findById(subjects, entry.subjectId);
  const period = findById(periods, entry.periodId);
  const color = subject?.color ?? NO_SUBJECT_COLOR;

  return (
    <SheetDetails title={entry.title} onEdit={onEdit}>
      <FieldGroup.Section>
        <Text {...typography("title2", { color: ink.label, bold: true })}>{entry.title}</Text>
        <DetailRow symbol={info.symbol}>{info.label}</DetailRow>
        {subject && <DetailRow leading={<SubjectDot color={color} />}>{subject.name}</DetailRow>}
      </FieldGroup.Section>

      <FieldGroup.Section title={t.entries.form.dueSection}>
        <DetailRow
          symbol={{ sf: "calendar", md: "calendar_today" }}
          trailing={
            // Like in the lists: overdue in red, due tomorrow in bold in the text color
            <Text
              textStyle={{
                color: overdue ? ink.danger : tomorrow ? ink.label : ink.secondary,
                fontWeight: overdue || tomorrow ? "700" : undefined,
              }}>
              {relativeDay(entry.date, now.date)}
            </Text>
          }>
          {formatDate(entry.date)}
        </DetailRow>
        {period && (
          <DetailRow symbol={{ sf: "clock", md: "schedule" }}>
            {t.entries.form.periodOption({
              period: periodLabel(periodNumber(periods, period.id)),
              time: period.startTime,
            })}
          </DetailRow>
        )}
        <TaskCheckbox
          label={t.entries.done}
          value={entry.completed}
          color={color}
          onValueChange={(completed) => checkOffEntry(entry, completed)}
        />
      </FieldGroup.Section>

      {entry.topic && (
        <FieldGroup.Section title={t.entries.form.preparationSection}>
          <Text textStyle={{ color: ink.label }}>{entry.topic}</Text>
        </FieldGroup.Section>
      )}

      {entry.description && (
        <FieldGroup.Section title={t.entries.form.notesSection}>
          <Text textStyle={{ color: ink.label }}>{entry.description}</Text>
        </FieldGroup.Section>
      )}

      <FieldGroup.Section>
        <DestructiveRow
          label={t.entries.form.delete}
          onPress={() => confirmDelete(entryDeletion(entry))}
        />
      </FieldGroup.Section>
    </SheetDetails>
  );
}

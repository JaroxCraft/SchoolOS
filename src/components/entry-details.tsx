import { Column, FieldGroup, Row, Spacer, Text } from "@expo/ui";

import { EntryTypeIcon } from "@/components/entry-type-icon";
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
import { isDueSoon, isOverdue } from "@/lib/entry-status";
import { ENTRY_TYPE_INFO, NO_SUBJECT_LABEL } from "@/lib/entry-types";
import { findById } from "@/lib/find";
import { periodLabel, periodNumber, periodRange } from "@/lib/schedule";
import { NO_SUBJECT_COLOR } from "@/lib/subject-colors";
import { typography } from "@/lib/typography";

type EntryDetailsProps = {
  entry: Entry;
  subjects: Subject[];
  periods: Period[];
  onEdit: () => void;
};

export function EntryDetails({ entry, subjects, periods, onEdit }: EntryDetailsProps) {
  const ink = useInk();
  const now = useNow();
  const overdue = isOverdue(entry, now, periods);
  const soon = isDueSoon(entry, now, periods);
  const info = ENTRY_TYPE_INFO[entry.type];
  const subject = findById(subjects, entry.subjectId);
  const period = findById(periods, entry.periodId);
  const color = subject?.color ?? NO_SUBJECT_COLOR;

  return (
    <SheetDetails title={info.label} onEdit={onEdit}>
      <FieldGroup.Section>
        <Column alignment="start" spacing={10} style={{ paddingVertical: 8 }}>
          <Row alignment="center" spacing={8}>
            <SubjectDot color={color} />
            <Text {...typography("footnote", { color: ink.secondary, bold: true })}>
              {subject?.name ?? NO_SUBJECT_LABEL}
            </Text>
            <Spacer flexible />
            <EntryTypeIcon type={entry.type} />
          </Row>
          <Text {...typography("title2", { color: ink.label, bold: true })}>{entry.title}</Text>
          {entry.description && <Text textStyle={{ color: ink.label }}>{entry.description}</Text>}
        </Column>
        <TaskCheckbox
          label={t.entries.done}
          value={entry.completed}
          color={color}
          ringColor={overdue ? ink.danger : undefined}
          onValueChange={(completed) => checkOffEntry(entry, completed)}
        />
      </FieldGroup.Section>

      <FieldGroup.Section title={t.entries.form.dueSection}>
        <DetailRow
          symbol={{ sf: "calendar", md: "calendar_today" }}
          trailing={
            // Like in the lists: overdue in red, due soon in bold in the text color
            <Text
              textStyle={{
                color: overdue ? ink.danger : soon ? ink.label : ink.secondary,
                fontWeight: overdue || soon ? "700" : undefined,
              }}>
              {overdue && entry.date === now.date
                ? t.entries.overdue
                : relativeDay(entry.date, now.date)}
            </Text>
          }>
          {formatDate(entry.date)}
        </DetailRow>
        {period && (
          <DetailRow symbol={{ sf: "clock", md: "schedule" }}>
            {t.entries.form.periodOption({
              period: periodLabel(periodNumber(periods, period.id)),
              time: periodRange(period),
            })}
          </DetailRow>
        )}
      </FieldGroup.Section>

      {entry.topic && (
        <FieldGroup.Section title={t.entries.form.preparationSection}>
          <Text textStyle={{ color: ink.label }}>{entry.topic}</Text>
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

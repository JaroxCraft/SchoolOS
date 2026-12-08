import { ListItem, Row, Text } from "@expo/ui";

import { EntryTypeIcon } from "@/components/entry-type-icon";
import { RowActions } from "@/components/row-actions";
import type { RowComponent } from "@/components/rows";
import { SubjectDot } from "@/components/subject-dot";
import { TaskCheckbox, toggleHaptic } from "@/components/task-checkbox";
import type { Entry, Subject } from "@/db/schema";
import { checkOffEntry } from "@/hooks/use-entry-placement";
import { type Ink, useInk } from "@/hooks/use-ink";
import { t } from "@/i18n";
import { deleteAction, editAction, entryDeletion } from "@/lib/confirm-delete";
import { formatDate, relativeDay } from "@/lib/dates";
import { isOverdue } from "@/lib/entry-status";
import { NO_SUBJECT_LABEL } from "@/lib/entry-types";
import { openEntry } from "@/lib/routes";
import type { RowAction } from "@/lib/row-action";
import { NO_SUBJECT_COLOR } from "@/lib/subject-colors";
import { SYSTEM_COLORS } from "@/lib/system-colors";
import { typography } from "@/lib/typography";

type EntryRowProps = {
  entry: Entry;
  subject: Subject | undefined;
  today: string;
};

function entryItem({ entry, subject, today }: EntryRowProps, ink: Ink) {
  const overdue = isOverdue(entry, today);
  const due = t.entries.rowDue({
    date: formatDate(entry.date),
    relative: relativeDay(entry.date, today),
  });

  return (
    <ListItem
      onPress={() => openEntry({ id: entry.id })}
      leading={
        <TaskCheckbox
          value={entry.completed}
          accessibilityLabel={entry.title}
          color={subject?.color ?? NO_SUBJECT_COLOR}
          onValueChange={(completed) => checkOffEntry(entry, completed)}
        />
      }
      trailing={<EntryTypeIcon type={entry.type} />}
      supportingText={
        <Row spacing={6} alignment="center">
          <SubjectDot color={subject?.color ?? NO_SUBJECT_COLOR} />
          <Text {...typography("footnote", { color: ink.label, bold: true })}>
            {subject?.abbreviation ?? NO_SUBJECT_LABEL}
          </Text>
          <Text {...typography("footnote", { color: overdue ? ink.danger : ink.secondary })}>
            {due}
          </Text>
        </Row>
      }>
      {entry.completed ? (
        <Text textStyle={{ color: ink.secondary }}>{entry.title}</Text>
      ) : (
        entry.title
      )}
    </ListItem>
  );
}

function entryRow(props: EntryRowProps, ink: Ink) {
  const { entry } = props;
  const toggle: RowAction = {
    label: entry.completed ? t.entries.open : t.entries.done,
    icon: entry.completed ? "arrow.uturn.backward" : "checkmark",
    tint: SYSTEM_COLORS.green,
    onPress: () => {
      toggleHaptic(!entry.completed);
      checkOffEntry(entry, !entry.completed);
    },
  };
  const remove = deleteAction(entryDeletion(entry));
  const edit = editAction(() => openEntry({ id: entry.id }));

  return (
    <RowActions leading={[toggle]} trailing={[remove]} menu={[toggle, edit, remove]}>
      {entryItem(props, ink)}
    </RowActions>
  );
}

function EntryRowComponent(props: EntryRowProps) {
  return entryRow(props, useInk());
}

export const EntryRow: RowComponent<EntryRowProps> = Object.assign(EntryRowComponent, {
  asListItem: entryRow,
});

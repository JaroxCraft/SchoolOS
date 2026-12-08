import { ListItem, Text } from "@expo/ui";

import { RowActions } from "@/components/row-actions";
import type { RowComponent } from "@/components/rows";
import { TaskCheckbox, toggleHaptic } from "@/components/task-checkbox";
import type { Entry, Period, Subject } from "@/db/schema";
import { checkOffEntry } from "@/hooks/use-entry-placement";
import { type Ink, useInk } from "@/hooks/use-ink";
import { t } from "@/i18n";
import { deleteAction, editAction, entryDeletion } from "@/lib/confirm-delete";
import { formatDate, relativeDay } from "@/lib/dates";
import { isDueTomorrow, isOverdue } from "@/lib/entry-status";
import { ENTRY_TYPE_INFO, NO_SUBJECT_LABEL } from "@/lib/entry-types";
import { openEntry } from "@/lib/routes";
import type { RowAction } from "@/lib/row-action";
import type { Now } from "@/lib/schedule";
import { NO_SUBJECT_COLOR } from "@/lib/subject-colors";
import { SYSTEM_COLORS } from "@/lib/system-colors";
import { typography } from "@/lib/typography";

type EntryRowProps = {
  entry: Entry;
  subject: Subject | undefined;
  now: Now;
  periods: Period[];
};

function entryItem({ entry, subject, now, periods }: EntryRowProps, ink: Ink) {
  const overdue = isOverdue(entry, now, periods);
  const red = overdue || isDueTomorrow(entry, now.date);
  const details = t.entries.rowDetails({
    type: ENTRY_TYPE_INFO[entry.type].label,
    subject: subject?.name ?? NO_SUBJECT_LABEL,
    date: formatDate(entry.date),
    relative: relativeDay(entry.date, now.date),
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
      supportingText={
        <Text
          {...typography("footnote", {
            color: red ? ink.danger : ink.secondary,
            bold: overdue,
          })}>
          {details}
        </Text>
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

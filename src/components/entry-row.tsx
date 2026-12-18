import { ListItem, Row, Text } from "@expo/ui";
import { Platform } from "react-native";

import { EntryTypeIcon } from "@/components/entry-type-icon";
import { RowActions } from "@/components/row-actions";
import type { RowComponent } from "@/components/rows";
import { SubjectDot } from "@/components/subject-dot";
import { TaskCheckbox, toggleHaptic } from "@/components/task-checkbox";
import type { Entry, Period, Subject } from "@/db/schema";
import { checkOffEntry } from "@/hooks/use-entry-placement";
import { type Ink, useInk } from "@/hooks/use-ink";
import { t } from "@/i18n";
import { deleteAction, editAction, entryDeletion } from "@/lib/confirm-delete";
import { contrastRatio, MIN_TEXT_CONTRAST, textOn } from "@/lib/contrast";
import { shortDueLabel } from "@/lib/dates";
import { isDueSoon, isOverdue } from "@/lib/entry-status";
import { NO_SUBJECT_LABEL } from "@/lib/entry-types";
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

// The subject in its color; a color too close to the row's background (yellow on white) becomes
// a small tag in that color with black or white text, so the subject stays readable. Every label
// has the tag's padding, so abbreviations and dates line up whether or not they are tags
function SubjectLabel({ color, ink, children }: { color: string; ink: Ink; children: string }) {
  const readable = contrastRatio(color, ink.surface) >= MIN_TEXT_CONTRAST;
  return (
    <Text
      numberOfLines={1}
      style={{
        paddingHorizontal: 4,
        paddingVertical: 1,
        ...(readable ? undefined : { backgroundColor: color, borderRadius: 4 }),
      }}
      {...typography("footnote", { color: readable ? color : textOn(color), bold: true })}>
      {children}
    </Text>
  );
}

// Overdue: the date in red, with the circle in red. Due soon (today or tomorrow, not yet
// overdue): the date in bold in the text color; red stays for overdue, and a subject's color may
// be red as well
function dueTextColor(overdue: boolean, soon: boolean, ink: Ink) {
  if (overdue) return ink.danger;
  return soon ? ink.label : ink.secondary;
}

function entryItem({ entry, subject, now, periods }: EntryRowProps, ink: Ink) {
  const overdue = isOverdue(entry, now, periods);
  const soon = isDueSoon(entry, now, periods);
  const due = shortDueLabel(entry.date, now.date);

  return (
    <ListItem
      onPress={() => openEntry({ id: entry.id })}
      leading={
        <TaskCheckbox
          value={entry.completed}
          accessibilityLabel={entry.title}
          // The subject's color is already the dot below the title; a checked circle stays neutral
          color={ink.secondary}
          ringColor={overdue ? ink.danger : undefined}
          onValueChange={(completed) => checkOffEntry(entry, completed)}
        />
      }
      trailing={<EntryTypeIcon type={entry.type} />}
      // The details stay on one line; long titles wrap to two lines at most
      supportingText={
        <Row spacing={6} alignment="center">
          <SubjectDot color={subject?.color ?? NO_SUBJECT_COLOR} />
          <SubjectLabel color={subject?.color ?? NO_SUBJECT_COLOR} ink={ink}>
            {subject?.abbreviation ?? NO_SUBJECT_LABEL}
          </SubjectLabel>
          <Text
            numberOfLines={1}
            {...typography("footnote", {
              color: dueTextColor(overdue, soon, ink),
              bold: overdue || soon,
            })}>
            {due}
          </Text>
        </Row>
      }>
      {/* On iOS an explicit title color combined with a line limit left a seam under the first completed row. */}
      <Text
        numberOfLines={2}
        style={entry.completed && Platform.OS === "ios" ? { opacity: 0.56 } : undefined}
        textStyle={entry.completed && Platform.OS !== "ios" ? { color: ink.secondary } : undefined}>
        {entry.title}
      </Text>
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
  const edit = editAction(() => openEntry({ id: entry.id, edit: true }));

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

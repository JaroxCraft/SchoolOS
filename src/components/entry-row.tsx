import { Icon, ListItem, Row, Text } from "@expo/ui";

import { EntryTypeIcon } from "@/components/entry-type-icon";
import { CAPSULE_PADDING, OUTLINE_PADDING, OutlinedText } from "@/components/outlined-text";
import { RowActions } from "@/components/row-actions";
import type { RowComponent } from "@/components/rows";
import { SubjectDot } from "@/components/subject-dot";
import { TaskCheckbox, toggleHaptic } from "@/components/task-checkbox";
import type { Entry, Period, Subject } from "@/db/schema";
import { checkOffEntry } from "@/hooks/use-entry-placement";
import { type Ink, useInk } from "@/hooks/use-ink";
import { useSymbol } from "@/hooks/use-symbol";
import { t } from "@/i18n";
import { deleteAction, editAction, entryDeletion } from "@/lib/confirm-delete";
import { contrastRatio, MIN_TEXT_CONTRAST, textOn } from "@/lib/contrast";
import { relativeDay, shortDueLabel } from "@/lib/dates";
import { isDueTomorrow, isOverdue } from "@/lib/entry-status";
import { NO_SUBJECT_LABEL } from "@/lib/entry-types";
import { openEntry } from "@/lib/routes";
import type { RowAction } from "@/lib/row-action";
import type { Now } from "@/lib/schedule";
import { NO_SUBJECT_COLOR } from "@/lib/subject-colors";
import { SYSTEM_COLORS } from "@/lib/system-colors";
import { typography } from "@/lib/typography";

// TEMPORARY: the looks for overdue entries and those due tomorrow that the comparison screen
// (settings/row-variants) shows side by side; one stays, the others and the prop go
export const DUE_STYLES = ["symbol", "ring", "pill", "outline", "tag"] as const;
export type DueStyle = (typeof DUE_STYLES)[number];
type DueState = "overdue" | "tomorrow" | undefined;

type EntryRowProps = {
  entry: Entry;
  subject: Subject | undefined;
  now: Now;
  periods: Period[];
  dueStyle?: DueStyle;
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

function OverdueSymbol({ ink }: { ink: Ink }) {
  const name = useSymbol("exclamationmark.circle.fill", "error");
  return name ? <Icon name={name} size={13} color={ink.danger} /> : null;
}

// The date below the title, marked by the chosen look when the entry is overdue or due tomorrow.
// Where "Überfällig" is written out, only the relative day follows it ("vor 2 Tagen"), so the
// line still fits next to the subject
function DueLabel({
  state,
  style,
  ink,
  relative,
  children,
}: {
  state: DueState;
  style: DueStyle;
  ink: Ink;
  relative: string;
  children: string;
}) {
  const plain = (
    <Text numberOfLines={1} {...typography("footnote", { color: ink.secondary })}>
      {children}
    </Text>
  );
  if (!state || style === "pill") return plain;

  const tomorrowBold = (
    <Text numberOfLines={1} {...typography("footnote", { color: ink.label, bold: true })}>
      {children}
    </Text>
  );
  const tomorrowOutlined = (
    <OutlinedText
      color={ink.secondary}
      fill={ink.surface}
      type={typography("footnote", { color: ink.label, bold: true })}>
      {children}
    </OutlinedText>
  );

  switch (style) {
    case "symbol":
      return state === "overdue" ? (
        <Row spacing={4} alignment="center">
          <OverdueSymbol ink={ink} />
          <Text numberOfLines={1} {...typography("footnote", { color: ink.danger, bold: true })}>
            {t.entries.dueState.overdueWithDate(relative)}
          </Text>
        </Row>
      ) : (
        tomorrowBold
      );
    case "ring":
      return state === "overdue" ? (
        <Text numberOfLines={1} {...typography("footnote", { color: ink.danger, bold: true })}>
          {children}
        </Text>
      ) : (
        tomorrowBold
      );
    case "outline":
      return state === "overdue" ? (
        <OutlinedText
          color={ink.danger}
          fill={ink.surface}
          type={typography("footnote", { color: ink.danger, bold: true })}>
          {children}
        </OutlinedText>
      ) : (
        tomorrowOutlined
      );
    case "tag":
      return state === "overdue" ? (
        <Text
          numberOfLines={1}
          style={{ ...OUTLINE_PADDING, backgroundColor: ink.danger, borderRadius: 5 }}
          {...typography("footnote", { color: "#FFFFFF", bold: true })}>
          {t.entries.dueState.overdueWithDate(relative)}
        </Text>
      ) : (
        tomorrowOutlined
      );
  }
}

// Variant "pill": the state as a capsule in front of the type icon
function DuePill({ state, ink }: { state: DueState; ink: Ink }) {
  if (!state) return null;
  if (state === "tomorrow") {
    return (
      <OutlinedText
        capsule
        color={ink.secondary}
        fill={ink.surface}
        type={typography("footnote", { color: ink.label, bold: true })}>
        {t.entries.dueState.tomorrow}
      </OutlinedText>
    );
  }
  return (
    <Text
      numberOfLines={1}
      style={{ ...CAPSULE_PADDING, borderRadius: 10, backgroundColor: ink.danger }}
      {...typography("footnote", { color: "#FFFFFF", bold: true })}>
      {t.entries.dueState.overdue}
    </Text>
  );
}

function entryItem({ entry, subject, now, periods, dueStyle = "symbol" }: EntryRowProps, ink: Ink) {
  const state: DueState = isOverdue(entry, now, periods)
    ? "overdue"
    : isDueTomorrow(entry, now.date)
      ? "tomorrow"
      : undefined;
  const due = shortDueLabel(entry.date, now.date);
  const relative = relativeDay(entry.date, now.date);

  return (
    <ListItem
      onPress={() => openEntry({ id: entry.id })}
      leading={
        <TaskCheckbox
          value={entry.completed}
          accessibilityLabel={entry.title}
          // The subject's color is already the dot below the title; a checked circle stays neutral
          color={ink.secondary}
          ringColor={dueStyle === "ring" && state === "overdue" ? ink.danger : undefined}
          onValueChange={(completed) => checkOffEntry(entry, completed)}
        />
      }
      trailing={
        dueStyle === "pill" && state ? (
          <Row spacing={8} alignment="center">
            <DuePill state={state} ink={ink} />
            <EntryTypeIcon type={entry.type} />
          </Row>
        ) : (
          <EntryTypeIcon type={entry.type} />
        )
      }
      // The details stay on one line; long titles wrap to two lines at most
      supportingText={
        <Row spacing={6} alignment="center">
          <SubjectDot color={subject?.color ?? NO_SUBJECT_COLOR} />
          <SubjectLabel color={subject?.color ?? NO_SUBJECT_COLOR} ink={ink}>
            {subject?.abbreviation ?? NO_SUBJECT_LABEL}
          </SubjectLabel>
          <DueLabel state={state} style={dueStyle} ink={ink} relative={relative}>
            {due}
          </DueLabel>
        </Row>
      }>
      <Text numberOfLines={2} textStyle={entry.completed ? { color: ink.secondary } : undefined}>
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

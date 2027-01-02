import { FieldGroup } from "@expo/ui";
import { useMemo, useState } from "react";

import { DateField } from "@/components/date-field";
import { DestructiveRow } from "@/components/rows";
import { NONE, noneToNull } from "@/components/search-picker";
import { SegmentedControl } from "@/components/segmented-control";
import { type SelectOption, SelectRow } from "@/components/select-row";
import { SheetForm } from "@/components/sheet-form";
import { useSubjectPicker } from "@/components/subject-picker";
import { TaskCheckbox } from "@/components/task-checkbox";
import { TextField } from "@/components/text-field";
import { saveEntry } from "@/db/actions";
import { useTeachers } from "@/db/queries";
import type { Entry, EntryType, Lesson, Period, Subject } from "@/db/schema";
import { useClosingForm } from "@/hooks/use-closing-form";
import { checkOffEntry } from "@/hooks/use-entry-placement";
import { useInk } from "@/hooks/use-ink";
import { useNow } from "@/hooks/use-now";
import { t } from "@/i18n";
import { entryDeletion } from "@/lib/confirm-delete";
import { type DueChoice, dueChoiceDates, type DueFields, suggestDue } from "@/lib/due-date";
import { ENTRY_TYPE_INFO, ENTRY_TYPE_OPTIONS, NO_SUBJECT_LABEL } from "@/lib/entry-types";
import { findById } from "@/lib/find";
import { periodLabel } from "@/lib/schedule";
import { NO_SUBJECT_COLOR } from "@/lib/subject-colors";
import { typography } from "@/lib/typography";

// The subject and period are NONE instead of null, as the pickers need a value
type FormState = Omit<DueFields, "subjectId" | "periodId"> & {
  type: EntryType;
  title: string;
  description: string;
  subjectId: number;
  periodId: number;
  completed: boolean;
  topic: string;
};

type EntryFormProps = {
  entry: Entry | undefined;
  initialSubjectId: number | null;
  subjects: Subject[];
  periods: Period[];
  lessons: Lesson[];
  // Edited from its details (<EntryDetails>): × and ✓ return there instead of closing the sheet
  returnTo?: () => void;
};

export function EntryForm({
  entry,
  initialSubjectId,
  subjects,
  periods,
  lessons,
  returnTo,
}: EntryFormProps) {
  const now = useNow();
  const ink = useInk();

  const derive = (state: FormState): FormState => {
    const due = suggestDue(
      { ...state, subjectId: noneToNull(state.subjectId), periodId: noneToNull(state.periodId) },
      lessons,
      periods,
      now
    );
    // A subject without scheduled lessons only offers tomorrow and manual selection.
    const dueChoice =
      state.dueChoice === "afterNext" && due.periodId === null ? "next" : state.dueChoice;
    return { ...state, dueChoice, date: due.date, periodId: due.periodId ?? NONE };
  };

  const [form, setForm] = useState<FormState>(() =>
    entry
      ? {
          type: entry.type,
          title: entry.title,
          description: entry.description ?? "",
          subjectId: entry.subjectId ?? NONE,
          date: entry.date,
          periodId: entry.periodId ?? NONE,
          dueChoice: "custom",
          completed: entry.completed,
          topic: entry.topic ?? "",
          periodPickedByUser: true,
        }
      : derive({
          type: "homework",
          title: "",
          description: "",
          subjectId: initialSubjectId ?? NONE,
          date: now.date,
          periodId: NONE,
          dueChoice: "next",
          completed: false,
          topic: "",
          periodPickedByUser: false,
        })
  );

  const change = (changes: Partial<FormState>) =>
    setForm((state) => derive({ ...state, ...changes }));
  // Editing content or checking off the entry must not recalculate its date.
  const edit = (changes: Partial<Omit<FormState, keyof DueFields>>) =>
    setForm((state) => ({ ...state, ...changes }));

  const info = ENTRY_TYPE_INFO[form.type];
  const subjectId = noneToNull(form.subjectId);
  const choiceDates = useMemo(
    () => dueChoiceDates(subjectId, lessons, periods, now),
    [subjectId, lessons, periods, now]
  );
  const [initialForm] = useState(form);
  const dirty = (
    ["type", "title", "description", "subjectId", "date", "periodId", "completed", "topic"] as const
  ).some((field) => form[field] !== initialForm[field]);
  const canSave = dirty && form.title.trim().length > 0;
  const { saving, saveAndClose, deleteAndClose } = useClosingForm(dirty, returnTo);

  const dueOptions: SelectOption<DueChoice>[] = [
    {
      label: choiceDates.next ? t.entries.form.nextLesson : t.entries.form.tomorrow,
      value: "next",
    },
  ];
  if (choiceDates.afterNext) {
    dueOptions.push({
      label: t.entries.form.lessonAfterNext,
      value: "afterNext",
    });
  }
  dueOptions.push({ label: t.entries.form.pickDate, value: "custom" });

  const subjectPicker = useSubjectPicker({
    label: t.entries.form.subject,
    value: form.subjectId,
    subjects,
    teachers: useTeachers(),
    lessons,
    extraChoices: [{ label: NO_SUBJECT_LABEL, value: NONE }],
    onChange: (subjectId) => change({ subjectId }),
  });

  const save = () =>
    saveAndClose(async () => {
      // Checked off or reopened here, it moves in the list beneath once the sheet has closed,
      // animated like from a row
      if (entry && form.completed !== entry.completed) {
        await checkOffEntry(entry, form.completed);
      }
      await saveEntry(entry?.id ?? null, {
        type: form.type,
        title: form.title.trim(),
        description: form.description.trim() || null,
        subjectId: noneToNull(form.subjectId),
        date: form.date,
        periodId: noneToNull(form.periodId),
        completed: form.completed,
        topic: info.gradable ? form.topic.trim() || null : null,
      });
    });

  const remove = () => {
    if (entry) deleteAndClose(entryDeletion(entry));
  };

  return (
    <>
      <SheetForm
        title={entry ? t.entries.editEntry : t.entries.newEntry}
        canSave={canSave && !saving}
        dirty={dirty}
        onSave={save}>
        <FieldGroup.Section>
          <TextField
            placeholder={info.titlePlaceholder}
            accessibilityLabel={t.entries.form.title}
            defaultValue={form.title}
            autoFocus={!entry}
            multiline
            {...typography("title2", { color: ink.label, bold: true })}
            onChangeText={(title) => edit({ title })}
          />
          <TextField
            placeholder={t.entries.form.descriptionPlaceholder}
            accessibilityLabel={t.entries.form.descriptionPlaceholder}
            defaultValue={form.description}
            multiline
            onChangeText={(description) => edit({ description })}
          />
          {entry && (
            <TaskCheckbox
              label={t.entries.done}
              value={form.completed}
              color={findById(subjects, form.subjectId)?.color ?? NO_SUBJECT_COLOR}
              onValueChange={(completed) => edit({ completed })}
            />
          )}
        </FieldGroup.Section>

        <FieldGroup.Section>
          <SelectRow
            label={t.entries.form.type}
            value={form.type}
            onChange={(type) => edit({ type })}
            options={ENTRY_TYPE_OPTIONS}
          />
          {subjectPicker.row}
        </FieldGroup.Section>

        {/* Switching to manual keeps the suggested lesson until a date or period is picked. */}
        <FieldGroup.Section
          title={choiceDates.next ? t.entries.form.lessonDueSection : t.entries.form.dueSection}>
          <SegmentedControl
            value={form.dueChoice}
            onChange={(dueChoice) => {
              if (dueChoice === "custom") {
                setForm((state) => ({ ...state, dueChoice }));
              } else {
                change({ dueChoice, periodPickedByUser: false });
              }
            }}
            options={dueOptions}
          />
          <DateField
            label={t.entries.form.date}
            value={form.date}
            onChange={(date) => change({ date, dueChoice: "custom" })}
          />
          <SelectRow
            label={t.entries.form.period}
            value={form.periodId}
            onChange={(periodId) =>
              change({ periodId, periodPickedByUser: true, dueChoice: "custom" })
            }
            options={[
              { label: t.entries.form.noPeriod, value: NONE },
              ...periods.map((period, index) => ({
                label: t.entries.form.periodOption({
                  period: periodLabel(index + 1),
                  time: period.startTime,
                }),
                value: period.id,
              })),
            ]}
          />
        </FieldGroup.Section>

        {info.gradable && (
          <FieldGroup.Section title={t.entries.form.preparationSection}>
            <TextField
              placeholder={t.entries.form.topicPlaceholder}
              accessibilityLabel={t.entries.form.preparationSection}
              defaultValue={form.topic}
              multiline
              onChangeText={(topic) => edit({ topic })}
            />
          </FieldGroup.Section>
        )}

        {entry && (
          <FieldGroup.Section>
            <DestructiveRow label={t.entries.form.delete} onPress={remove} />
          </FieldGroup.Section>
        )}
      </SheetForm>
      {subjectPicker.sheet}
    </>
  );
}

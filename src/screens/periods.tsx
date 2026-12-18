import { FieldGroup, Text } from "@expo/ui";
import { router, Stack } from "expo-router";

import { SecondaryText } from "@/components/form-list";
import { PushedForm } from "@/components/pushed-form";
import { ActionRow, DestructiveRow } from "@/components/rows";
import { TimeRangeRow } from "@/components/time-range-row";
import { savePeriods } from "@/db/actions";
import { useLessons, usePeriods } from "@/db/queries";
import type { PeriodDraft } from "@/db/schema";
import { useDraftEditor } from "@/hooks/use-draft-editor";
import { useStepButton } from "@/hooks/use-header-button";
import { useInk } from "@/hooks/use-ink";
import { t } from "@/i18n";
import { confirm } from "@/lib/confirm";
import { addMinutes, minutesOf } from "@/lib/dates";
import { openScreen, useSchoolRoutes } from "@/lib/routes";
import { periodLabel } from "@/lib/schedule";

const LESSON_MINUTES = 50;
const FIRST_START = "07:25";

const minutesBetween = (start: string, end: string) => minutesOf(end) - minutesOf(start);

const gridKey = (grid: PeriodDraft[]) =>
  grid.map(({ id, startTime, endTime }) => `${id}:${startTime}-${endTime}`).join(",");

function changePeriod(grid: PeriodDraft[], index: number, start: string, end: string) {
  const period = grid[index];
  const previous = grid[index - 1];
  if (previous && minutesBetween(previous.endTime, start) < 0) start = previous.endTime;
  if (start !== period.startTime) {
    const length = minutesBetween(period.startTime, period.endTime);
    end = addMinutes(start, length > 0 ? length : LESSON_MINUTES);
  } else if (minutesBetween(start, end) <= 0) {
    end = addMinutes(start, LESSON_MINUTES);
  }
  const changed = [...grid];
  changed[index] = { ...period, startTime: start, endTime: end };
  for (let next = index + 1; next < changed.length; next++) {
    const previousEnd = changed[next - 1].endTime;
    const { startTime, endTime } = changed[next];
    if (minutesBetween(previousEnd, startTime) >= 0) break;
    const length = minutesBetween(startTime, endTime);
    changed[next] = {
      ...changed[next],
      startTime: previousEnd,
      endTime: addMinutes(previousEnd, length > 0 ? length : LESSON_MINUTES),
    };
  }
  return changed;
}

export default function PeriodsEditScreen() {
  const periods = usePeriods();
  const lessons = useLessons();
  const routes = useSchoolRoutes();
  const ink = useInk();
  const nextButton = useStepButton("next");
  const {
    current: grid,
    setDraft,
    dirty,
    saving,
    saveAndLeave,
  } = useDraftEditor<PeriodDraft[]>({
    saved: periods,
    keyOf: gridKey,
    save: savePeriods,
    // Leaving the settings after saving keeps the lock, since ✓ can still be tapped while the
    // screen slides away; the setup step stays below the next one and is used again on the way back
    closesOnSuccess: !routes.setup,
    resetsAfterSave: true,
  });
  const last = grid.at(-1);

  const add = () => {
    const start = last ? last.endTime : FIRST_START;
    setDraft([...grid, { id: null, startTime: start, endTime: addMinutes(start, LESSON_MINUTES) }]);
  };

  const removeLast = () => {
    if (!last) return;
    const remove = () => setDraft(grid.slice(0, -1));
    const used = lessons.filter((lesson) => lesson.periodId === last.id).length;
    if (used === 0) {
      remove();
      return;
    }
    confirm({
      title: t.school.periodGrid.removeLastConfirm.title,
      message: t.school.periodGrid.removeLastConfirm.message(used),
      confirmLabel: t.common.remove,
      icon: "trash",
      onConfirm: remove,
    });
  };

  return (
    <PushedForm
      title={t.school.periodGrid.title}
      canSave={dirty && !saving}
      dirty={dirty}
      onSave={routes.setup ? undefined : () => saveAndLeave(() => router.back())}
      toolbar={
        routes.setup &&
        nextButton && (
          <Stack.Toolbar.Button
            {...nextButton}
            disabled={grid.length === 0 || saving}
            onPress={() => saveAndLeave(() => openScreen(routes.subjects))}
          />
        )
      }>
      <FieldGroup.Section>
        {grid.length === 0 && (
          <Text textStyle={{ color: ink.secondary }}>{t.school.periodGrid.empty}</Text>
        )}
        {grid.map((period, index) => (
          <TimeRangeRow
            key={period.id ?? `new-${index}`}
            label={periodLabel(index + 1)}
            start={period.startTime}
            end={period.endTime}
            onChange={(start, end) => setDraft(changePeriod(grid, index, start, end))}
          />
        ))}
        <ActionRow label={t.school.periodGrid.add} onPress={add} />
        <FieldGroup.SectionFooter>
          <SecondaryText>{t.school.periodGrid.footer}</SecondaryText>
        </FieldGroup.SectionFooter>
      </FieldGroup.Section>

      {last && (
        <FieldGroup.Section>
          <DestructiveRow label={t.school.periodGrid.removeLast} onPress={removeLast} />
        </FieldGroup.Section>
      )}
    </PushedForm>
  );
}

import { Host } from "@expo/ui";
import { useHeaderHeight } from "expo-router/react-navigation";
import { useRef, useState } from "react";
import {
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  type ScrollViewInstance,
  Platform,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState } from "@/components/empty-state";
import { COLUMN_GAP, GUTTER_WIDTH, LessonTimeline } from "@/components/lesson-timeline";
import { Screen } from "@/components/screen";
import { SegmentedControl } from "@/components/segmented-control";
import { WeekStrip } from "@/components/week-strip";
import { colors, useNativeColorsRefresh } from "@/constants/colors";
import { useLessons, usePeriods, useSubjects, useTeachers } from "@/db/queries";
import { useNow } from "@/hooks/use-now";
import { t } from "@/i18n";
import { formatDate, type IsoDate, type Weekday } from "@/lib/dates";
import { openScreen, SCHOOL_ROUTES } from "@/lib/routes";
import { defaultDay, schoolWeek, shownWeekday, visiblePeriods } from "@/lib/schedule";

const PADDING = 16;
// A 50-minute lesson is 80 pt tall in the day view, 55 pt in the week view
const DAY_POINTS_PER_MINUTE = 1.6;
const WEEK_POINTS_PER_MINUTE = 1.1;

type Mode = "day" | "week";

export default function TimetableScreen() {
  useNativeColorsRefresh();
  const { width } = useWindowDimensions();
  const periods = usePeriods();
  const subjects = useSubjects();
  const teachers = useTeachers();
  const lessons = useLessons();
  const now = useNow();
  const pager = useRef<ScrollViewInstance>(null);
  const positioned = useRef<{ pager: ScrollViewInstance | null; width: number }>(null);
  const reducedMotion = useReducedMotion();
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const [frameHeight, setFrameHeight] = useState(0);

  const [mode, setMode] = useState<Mode>("day");
  // A day the user picked stays until the date changes; otherwise the timetable follows the clock
  const [chosen, setChosen] = useState<IsoDate | null>(null);
  const [chosenOn, setChosenOn] = useState(now.date);
  if (chosenOn !== now.date) {
    setChosenOn(now.date);
    setChosen(null);
  }
  const defaultDate = defaultDay(lessons, periods, now);
  const shownDate = chosen ?? defaultDate;
  const days = schoolWeek(shownDate);
  const selected = shownWeekday(shownDate);

  const shown = visiblePeriods(lessons, periods);
  if (shown.length === 0) {
    return (
      <Screen title={t.common.tabs.timetable}>
        <EmptyState
          icon={{ ios: "calendar", android: "calendar_view_week" }}
          title={t.school.timetable.empty.title}
          message={t.school.timetable.empty.message}
          action={{
            label: t.school.setupSteps.timetable,
            onPress: () => openScreen(SCHOOL_ROUTES.settings.timetable),
          }}
        />
      </Screen>
    );
  }

  const scrollToDay = (weekday: number, animated: boolean) =>
    pager.current?.scrollTo({ x: (weekday - 1) * width, animated });

  const selectDay = (weekday: Weekday) => {
    setChosen(days[weekday - 1].date);
    if (mode === "week") {
      setMode("day");
      return;
    }
    scrollToDay(weekday, !reducedMotion);
  };

  const selectPage = (page: number) => {
    const index = Math.min(Math.max(page, 0), days.length - 1);
    const weekday = days[index].weekday;
    if (weekday !== selected) setChosen(days[index].date);
  };

  // When the finger lifts, the week row switches to the day the page will come to rest on, so the
  // circle animates while the page slides into place, like in Calendar. iOS reports where the
  // scroll will end; Android only the swipe direction, as the finger's velocity (negative towards
  // the next day, the opposite of the iOS content velocity).
  const selectDayOfSwipe = ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { targetContentOffset, contentOffset, velocity } = nativeEvent;
    if (targetContentOffset) {
      selectPage(Math.round(targetContentOffset.x / width));
      return;
    }
    const towardsNext = (Platform.OS === "android" ? -1 : 1) * (velocity?.x ?? 0);
    const page = contentOffset.x / width;
    if (towardsNext > 0.2) selectPage(Math.ceil(page));
    else if (towardsNext < -0.2) selectPage(Math.floor(page));
    else selectPage(Math.round(page));
  };

  // The page the scroll came to rest on, in case Android's fling ended elsewhere than guessed
  const selectRestingDay = ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) =>
    selectPage(Math.round(nativeEvent.contentOffset.x / width));

  const timeline = {
    periods,
    visiblePeriods: shown,
    lessons,
    subjects,
    teachers,
    now,
  };

  // The day pager reaches down to the tab bar, so a swipe anywhere below the week row changes the
  // day, not only on the lessons. iOS draws the scroll view under the navigation and tab bar and
  // insets its content by them, so the content must fill only the space between them; filling the
  // whole frame would let the page scroll by that much.
  const fillPage =
    Platform.OS === "ios" ? { minHeight: frameHeight - headerHeight - insets.bottom } : styles.fill;

  return (
    <Screen title={t.common.tabs.timetable}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        // A short timetable can still be pushed up a little, and the indicator flashed at the right
        // edge when the large title came back
        showsVerticalScrollIndicator={false}
        onLayout={(event) => setFrameHeight(event.nativeEvent.layout.height)}
        contentContainerStyle={[styles.content, fillPage]}>
        <View style={styles.header}>
          <Host matchContents={{ vertical: true }}>
            <SegmentedControl
              value={mode}
              onChange={setMode}
              options={[
                { label: t.school.timetable.modes.day, value: "day" },
                { label: t.school.timetable.modes.week, value: "week" },
              ]}
            />
          </Host>
          <Text style={styles.date}>
            {mode === "day"
              ? formatDate(days[selected - 1].date)
              : t.dates.dateRange(formatDate(days[0].date), formatDate(days[days.length - 1].date))}
          </Text>
        </View>
        <View style={mode === "week" ? styles.week : styles.header}>
          <WeekStrip
            days={days}
            selected={mode === "day" ? selected : null}
            today={now.date}
            onSelect={selectDay}
            inset={mode === "week" ? GUTTER_WIDTH + COLUMN_GAP : 0}
            gap={COLUMN_GAP}
          />
        </View>

        {mode === "day" ? (
          <ScrollView
            key={`${now.date}:${defaultDate}`}
            ref={pager}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            // Opens on the chosen day without a visible scroll. Later layouts, e.g. while the
            // timetable grows, would pull a swipe in progress back to the chosen day.
            onLayout={() => {
              const last = positioned.current;
              const isFirstLayoutOrResize =
                last === null || last.pager !== pager.current || last.width !== width;
              if (!isFirstLayoutOrResize) return;
              positioned.current = { pager: pager.current, width };
              scrollToDay(selected, false);
            }}
            onScrollEndDrag={selectDayOfSwipe}
            onMomentumScrollEnd={selectRestingDay}>
            {days.map((day) => (
              <View key={day.weekday} style={{ width, paddingHorizontal: PADDING }}>
                <LessonTimeline
                  {...timeline}
                  days={[day]}
                  pointsPerMinute={DAY_POINTS_PER_MINUTE}
                  width={width - 2 * PADDING}
                  compact={false}
                />
              </View>
            ))}
          </ScrollView>
        ) : (
          <View style={styles.week}>
            <LessonTimeline
              {...timeline}
              days={days}
              pointsPerMinute={WEEK_POINTS_PER_MINUTE}
              width={width - PADDING}
              compact
            />
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: {
    flexGrow: 1,
  },
  content: {
    paddingTop: 8,
    paddingBottom: 24,
    gap: 16,
  },
  header: {
    paddingHorizontal: PADDING,
    gap: 12,
  },
  date: {
    color: colors.secondaryLabel,
    fontSize: 15,
    fontWeight: "600",
  },
  week: {
    paddingLeft: PADDING / 2,
    paddingRight: PADDING / 2,
  },
});

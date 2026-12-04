import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";

import { EmptyState } from "@/components/empty-state";
import { EntryDetails } from "@/components/entry-details";
import { EntryForm } from "@/components/entry-form";
import { SheetPresentation } from "@/components/sheet-form";
import { useEntries, useLessons, usePeriods, useSubjects } from "@/db/queries";
import { useLastDefined } from "@/hooks/use-last-defined";
import { t } from "@/i18n";

// An existing entry opens with its details; "Edit" turns them into the form, and × or ✓ turn it
// back. Opened for editing (`edit`, e.g. from a row's menu), it shows only the form, which closes
// the sheet as for a new entry.
export default function EntryScreen() {
  const { id, subjectId, edit } = useLocalSearchParams<{
    id: string;
    subjectId?: string;
    edit?: string;
  }>();
  const subjects = useSubjects();
  const periods = usePeriods();
  const lessons = useLessons();
  const found = useEntries().find((candidate) => String(candidate.id) === id);
  const entry = useLastDefined(found);
  const [editing, setEditing] = useState(false);

  if (id !== "new" && !entry) {
    return (
      <EmptyState
        icon={{ ios: "questionmark.circle", android: "help" }}
        title={t.entries.notFound.title}
        message={t.entries.notFound.message}
        action={{ label: t.common.close, onPress: () => router.back() }}
      />
    );
  }

  const withDetails = entry !== undefined && edit === undefined;

  return (
    <SheetPresentation>
      {withDetails && !editing ? (
        <EntryDetails
          entry={entry}
          subjects={subjects}
          periods={periods}
          onEdit={() => setEditing(true)}
        />
      ) : (
        <EntryForm
          entry={entry}
          initialSubjectId={subjectId ? Number(subjectId) : null}
          subjects={subjects}
          periods={periods}
          lessons={lessons}
          returnTo={withDetails ? () => setEditing(false) : undefined}
        />
      )}
    </SheetPresentation>
  );
}

import { usePreventRemove } from "expo-router";
import { useState } from "react";

import { t } from "@/i18n";
import { confirm } from "@/lib/confirm";

// Asks "Discard changes?" before the screen is left with unsaved changes. With `returnTo`, leaving
// the screen (×, back, swiping the sheet down) returns instead: the screen stays and returnTo runs,
// after the question if there are changes, e.g. an entry's form returning to its details.
export function useDiscardGuard(dirty: boolean, returnTo?: () => void) {
  // Turns the prevention off in the same update that disables it, so the prop never stays true
  // after repeat/disablePrevention (usePreventRemove warns about that in development)
  const [leaving, setLeaving] = useState(false);
  const disablePrevention = usePreventRemove((dirty || !!returnTo) && !leaving, ({ repeat }) => {
    const leave =
      returnTo ??
      (() => {
        setLeaving(true);
        repeat();
      });
    if (!dirty) {
      leave();
      return;
    }
    confirm({
      title: t.common.discard.title,
      message: t.common.discard.message,
      confirmLabel: t.common.discard.confirm,
      onConfirm: leave,
    });
  });
  return () => {
    setLeaving(true);
    disablePrevention();
  };
}

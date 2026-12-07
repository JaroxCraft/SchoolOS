import { router } from "expo-router";

import { useDiscardGuard } from "@/hooks/use-discard-guard";
import { useSaving } from "@/hooks/use-saving";
import { confirmDelete, type Deletion } from "@/lib/confirm-delete";
import { saveFailed } from "@/lib/save-failed";

// A form that closes its screen once saved or deleted. With `returnTo`, saving and leaving the
// screen (see useDiscardGuard) return to where the form came from on the same screen instead;
// deleting still closes it.
export function useClosingForm(dirty: boolean, returnTo?: () => void) {
  const allowLeave = useDiscardGuard(dirty, returnTo);
  const { saving, run } = useSaving({ closesOnSuccess: true });

  return {
    saving,
    saveAndClose: (save: () => Promise<unknown>) =>
      run(async () => {
        await save();
        if (returnTo) {
          returnTo();
          return;
        }
        allowLeave();
        router.back();
      }).catch(saveFailed),
    deleteAndClose: (deletion: Deletion) => confirmDelete(deletion, allowLeave),
  };
}

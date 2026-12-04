import { Stack } from "expo-router";
import type { ReactNode } from "react";

import { FormList } from "@/components/form-list";
import { useEditButton, useSaveButton } from "@/hooks/use-header-button";

export type SheetFormProps = {
  title: string;
  canSave: boolean;
  // Unsaved changes: iOS then blocks swiping the sheet down, so the discard question can be asked.
  // Android asks via useDiscardGuard before leaving and ignores it.
  dirty: boolean;
  onSave: () => void;
  children: ReactNode;
};

export type SheetDetailsProps = {
  title: string;
  onEdit: () => void;
  children: ReactNode;
};

// Wraps the whole screen of a sheet. iOS keeps track of its presentation there (sheet-form.ios.tsx);
// Android has nothing to wait for.
export function SheetPresentation({ children }: { children: ReactNode }) {
  return children;
}

export function SheetForm({ title, canSave, onSave, children }: SheetFormProps) {
  const saveButton = useSaveButton();

  return (
    <>
      <Stack.Title>{title}</Stack.Title>
      <Stack.Toolbar placement="right">
        {saveButton && (
          <Stack.Toolbar.Button {...saveButton} disabled={!canSave} onPress={onSave} />
        )}
      </Stack.Toolbar>
      <FormList>{children}</FormList>
    </>
  );
}

// The details of something in a sheet, read-only, with a pencil that switches to its form. Closed
// with the back arrow of the header.
export function SheetDetails({ title, onEdit, children }: SheetDetailsProps) {
  const editButton = useEditButton();

  return (
    <>
      <Stack.Title>{title}</Stack.Title>
      <Stack.Toolbar placement="right">
        {editButton && <Stack.Toolbar.Button {...editButton} onPress={onEdit} />}
      </Stack.Toolbar>
      <FormList>{children}</FormList>
    </>
  );
}

import { Icon } from "@expo/ui";

import type { EntryType } from "@/db/schema";
import { useInk } from "@/hooks/use-ink";
import { useSymbol } from "@/hooks/use-symbol";
import { ENTRY_TYPE_ICON_WIDTH, ENTRY_TYPE_INFO } from "@/lib/entry-types";

export function EntryTypeIcon({ type }: { type: EntryType }) {
  return <EntryTypeSymbol key={type} type={type} />;
}

function EntryTypeSymbol({ type }: { type: EntryType }) {
  const ink = useInk();
  const { label, symbol } = ENTRY_TYPE_INFO[type];
  const name = useSymbol(symbol.sf, symbol.md);
  if (!name) return null;

  return (
    <Icon
      name={name}
      size={22}
      color={ink.secondary}
      style={{ width: ENTRY_TYPE_ICON_WIDTH }}
      accessibilityLabel={label}
    />
  );
}

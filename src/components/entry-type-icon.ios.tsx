import { Icon } from "@expo/ui";
import { accessibilityLabel } from "@expo/ui/swift-ui/modifiers";

import type { EntryType } from "@/db/schema";
import { useInk } from "@/hooks/use-ink";
import { ENTRY_TYPE_ICON_WIDTH, ENTRY_TYPE_INFO } from "@/lib/entry-types";

export function EntryTypeIcon({ type }: { type: EntryType }) {
  const ink = useInk();
  const { label, symbol } = ENTRY_TYPE_INFO[type];

  return (
    <Icon
      name={symbol.sf}
      size={17}
      color={ink.secondary}
      // SF Symbols differ in width; a fixed frame lines the icons up in one column
      style={{ width: ENTRY_TYPE_ICON_WIDTH }}
      modifiers={[accessibilityLabel(label)]}
    />
  );
}

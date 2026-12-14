import type { AndroidSymbol, SFSymbol } from "expo-symbols";

import { ENTRY_TYPES, type EntryType } from "@/db/schema";
import { t } from "@/i18n";

type EntryTypeInfo = {
  label: string;
  titlePlaceholder: string;
  gradable: boolean;
  symbol: { sf: SFSymbol; md: AndroidSymbol };
};

const GRADABLE: Record<EntryType, boolean> = {
  homework: false,
  exam: true,
  presentation: true,
  submission: true,
  other: false,
};

const SYMBOLS: Record<EntryType, EntryTypeInfo["symbol"]> = {
  homework: { sf: "text.book.closed", md: "menu_book" },
  exam: { sf: "pencil.and.list.clipboard", md: "quiz" },
  presentation: { sf: "display", md: "co_present" },
  submission: { sf: "tray.and.arrow.up", md: "upload_file" },
  other: { sf: "ellipsis.circle", md: "more_horiz" },
};

export const ENTRY_TYPE_INFO = Object.fromEntries(
  ENTRY_TYPES.map((type) => [
    type,
    { ...t.entries.types[type], gradable: GRADABLE[type], symbol: SYMBOLS[type] },
  ])
) as Record<EntryType, EntryTypeInfo>;

export const ENTRY_TYPE_OPTIONS = ENTRY_TYPES.map((type) => ({
  label: ENTRY_TYPE_INFO[type].label,
  value: type,
}));

export const NO_SUBJECT_LABEL = t.entries.noSubject;

// Width of the column a list row's type icon sits in, in points/dp
export const ENTRY_TYPE_ICON_WIDTH = 24;

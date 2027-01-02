import { Icon } from "@expo/ui";
import { Platform } from "react-native";

import { useInk } from "@/hooks/use-ink";
import { useSymbol } from "@/hooks/use-symbol";

export function TrashIcon() {
  const ink = useInk();
  const name = useSymbol("trash", "delete");
  return name ? (
    <Icon name={name} size={Platform.OS === "ios" ? 17 : 20} color={ink.danger} />
  ) : null;
}

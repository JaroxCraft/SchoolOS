import { Box, Icon } from "@expo/ui/jetpack-compose";
import { background, clip, Shapes, size } from "@expo/ui/jetpack-compose/modifiers";

import { useInk } from "@/hooks/use-ink";
import { useSymbol } from "@/hooks/use-symbol";
import { luminance } from "@/lib/contrast";
import type { RowSymbol } from "@/lib/row-action";

export function RowIcon({ sf, md, color: symbolColor }: RowSymbol) {
  const ink = useInk();
  const source = useSymbol(sf, md);
  // The Material label is "#RRGGBBAA"; drop its alpha so the tint alpha can be appended
  const color = luminance(symbolColor) < 0.02 ? ink.label.slice(0, 7) : symbolColor;
  if (!source || typeof source === "string") return null;

  return (
    <Box
      contentAlignment="center"
      modifiers={[size(40, 40), clip(Shapes.Circle), background(`${color}2E`)]}>
      <Icon source={source} size={22} tint={color} />
    </Box>
  );
}

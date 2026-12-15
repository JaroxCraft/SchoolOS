import { Text } from "@expo/ui";

import type { Typography } from "@/lib/typography";

export type OutlinedTextProps = {
  children: string;
  // The color of the outline
  color: string;
  // The color inside the outline: Compose draws a rounded border as a filled shape with the
  // inside painted over it
  fill: string;
  capsule?: boolean;
  type: Typography;
};

export const OUTLINE_PADDING = { paddingHorizontal: 5, paddingVertical: 1 };
export const CAPSULE_PADDING = { paddingHorizontal: 8, paddingVertical: 2 };

// One line of text in a thin rounded outline, e.g. a tag
export function OutlinedText({ children, color, fill, capsule, type }: OutlinedTextProps) {
  return (
    <Text
      numberOfLines={1}
      style={{
        ...(capsule ? CAPSULE_PADDING : OUTLINE_PADDING),
        borderWidth: 1,
        borderColor: color,
        borderRadius: capsule ? 10 : 5,
        backgroundColor: fill,
      }}
      {...type}>
      {children}
    </Text>
  );
}

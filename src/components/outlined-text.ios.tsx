import { Text } from "@expo/ui";
import { strokeBorder } from "@expo/ui/swift-ui/modifiers";

import {
  CAPSULE_PADDING,
  OUTLINE_PADDING,
  type OutlinedTextProps,
} from "@/components/outlined-text";

// iOS: the outline is a stroke traced inside the rounded shape, laid over the padded text. A
// border with a corner radius (style.borderRadius) is a square border clipped to the rounded
// shape, which cuts off its corners.
export function OutlinedText({ children, color, capsule, type }: OutlinedTextProps) {
  return (
    <Text
      numberOfLines={1}
      textStyle={type.textStyle}
      style={capsule ? CAPSULE_PADDING : OUTLINE_PADDING}
      modifiers={[
        ...(type.modifiers ?? []),
        strokeBorder({
          content: color,
          shape: capsule ? "capsule" : "roundedRectangle",
          cornerRadius: 5,
        }),
      ]}>
      {children}
    </Text>
  );
}

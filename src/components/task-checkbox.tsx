import { Checkbox, Row, Text } from "@expo/ui/jetpack-compose";
import { defaultMinSize, semantics, toggleable } from "@expo/ui/jetpack-compose/modifiers";
import * as Haptics from "expo-haptics";

// Material's minimum touch target, which a checkbox without its own tap loses
const MIN_TOUCH_TARGET = 48;

export type TaskCheckboxProps = {
  value: boolean;
  onValueChange: (value: boolean) => void;
  label?: string;
  accessibilityLabel?: string;
  color?: string;
  // The empty circle (iOS) or box (Android) in this color instead of gray, e.g. red when overdue
  ringColor?: string;
};

export function toggleHaptic(checked: boolean) {
  Haptics.performAndroidHapticsAsync(
    checked ? Haptics.AndroidHaptics.Toggle_On : Haptics.AndroidHaptics.Toggle_Off
  );
}

export function TaskCheckbox({
  value,
  onValueChange,
  label,
  accessibilityLabel,
  ringColor,
}: TaskCheckboxProps) {
  const toggle = (checked: boolean) => {
    toggleHaptic(checked);
    onValueChange(checked);
  };

  // Compose's Checkbox, as the universal one takes no colors
  const colors = ringColor ? { uncheckedColor: ringColor } : undefined;

  if (label) {
    // The whole row takes the tap, like in the universal Checkbox
    return (
      <Row
        verticalAlignment="center"
        horizontalArrangement={{ spacedBy: 8 }}
        modifiers={[toggleable(value, () => toggle(!value), { role: "checkbox" })]}>
        <Checkbox
          value={value}
          colors={colors}
          modifiers={[defaultMinSize({ minWidth: MIN_TOUCH_TARGET, minHeight: MIN_TOUCH_TARGET })]}
        />
        <Text>{label}</Text>
      </Row>
    );
  }

  return (
    <Checkbox
      value={value}
      onCheckedChange={toggle}
      colors={colors}
      modifiers={
        accessibilityLabel ? [semantics({ contentDescription: accessibilityLabel })] : undefined
      }
    />
  );
}

import { Checkbox } from "@expo/ui";
import { Checkbox as ComposeCheckbox } from "@expo/ui/jetpack-compose";
import { semantics } from "@expo/ui/jetpack-compose/modifiers";
import * as Haptics from "expo-haptics";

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

  if (label) return <Checkbox value={value} onValueChange={toggle} label={label} />;

  // Without a label the universal Checkbox is Compose's, which takes the colors directly
  return (
    <ComposeCheckbox
      value={value}
      onCheckedChange={toggle}
      colors={ringColor ? { uncheckedColor: ringColor } : undefined}
      modifiers={
        accessibilityLabel ? [semantics({ contentDescription: accessibilityLabel })] : undefined
      }
    />
  );
}

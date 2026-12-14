import { Button, Host, NavigationStack, Toolbar, ToolbarItem } from "@expo/ui/swift-ui";
import {
  disabled,
  navigationBarTitleDisplayMode,
  navigationTitle,
} from "@expo/ui/swift-ui/modifiers";
import { router, Stack, useNavigation, useRoute } from "expo-router";
import type { NativeStackNavigationProp } from "expo-router/native-stack";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from "react";

import { FormGroup } from "@/components/form-group";
import type { SheetDetailsProps, SheetFormProps } from "@/components/sheet-form";
import { t } from "@/i18n";
import { holdSheetClosing, releaseSheetClosing } from "@/lib/sheet-transition";

// Longer than any presentation, in case the end of the transition is never reported
const PRESENTED_FALLBACK_MS = 1500;
// The route param expo-router adds to a screen that zooms out of a Link.AppleZoom
// (INTERNAL_EXPO_ROUTER_ZOOM_TRANSITION_SOURCE_ID_PARAM_NAME, not exported by expo-router)
const ZOOM_SOURCE_PARAM = "__internal_expo_router_zoom_transition_source_id";

type WhenPresented = (action: () => void) => void;

const WhenPresentedContext = createContext<WhenPresented>((action) => action());

// iOS: the sheet draws its own navigation bar in SwiftUI, with × "Cancel" and ✓ "Save" as in
// the forms of Music and Calendar. The route hides the header of the stack (src/app/_layout.tsx):
// with it, react-native-screens nests a second stack in the sheet, and the zoom transition from the
// "+" (Link.AppleZoom) would be set on that inner screen instead of the presented one, so the
// sheet would slide up instead of growing out of the button.
//
// Closing it while it still zooms in would leave react-native-screens unable to present or dismiss
// any modal until the app restarts (expo/expo#43804; a fix is proposed in react-native-screens
// PR #4731, which is not merged yet). So the buttons of the bar take a tap at any time, but carry it
// out once the sheet is fully presented; and the "+" waits while the sheet shrinks back
// (isSheetClosing). A sheet opened without the zoom (e.g. an entry from a list) slides down instead
// and holds back nothing.
//
// This wraps the whole screen of the sheet, so the sheet stays presented when its content changes,
// e.g. an entry switching from its details to its form.
export function SheetPresentation({ children }: { children: ReactNode }) {
  const navigation = useNavigation<NativeStackNavigationProp<Record<string, object | undefined>>>();
  const params = useRoute().params as Record<string, unknown> | undefined;
  const zoomed = !!params?.[ZOOM_SOURCE_PARAM];
  const presented = useRef(false);
  const pending = useRef<(() => void) | null>(null);

  useEffect(() => {
    // Swiped down to the end: the transition is over when the screen unmounts
    let closed = false;
    const finishPresenting = () => {
      if (presented.current) return;
      presented.current = true;
      pending.current?.();
      pending.current = null;
    };
    const fallback = setTimeout(finishPresenting, PRESENTED_FALLBACK_MS);
    const unsubscribeStart = navigation.addListener("transitionStart", (event) => {
      if (event.data.closing) holdSheetClosing();
    });
    const unsubscribeEnd = navigation.addListener("transitionEnd", (event) => {
      if (!event.data.closing) {
        finishPresenting();
        return;
      }
      closed = true;
      releaseSheetClosing(false);
    });
    const unsubscribeCancel = navigation.addListener("gestureCancel", () =>
      releaseSheetClosing(false)
    );
    return () => {
      clearTimeout(fallback);
      unsubscribeStart();
      unsubscribeEnd();
      unsubscribeCancel();
      // Closed from JS: unmounted right away, while a zoomed sheet still shrinks back
      if (!closed) releaseSheetClosing(zoomed);
    };
  }, [navigation, zoomed]);

  const whenPresented = useCallback<WhenPresented>((action) => {
    if (presented.current) action();
    else pending.current = action;
  }, []);

  return (
    <WhenPresentedContext.Provider value={whenPresented}>{children}</WhenPresentedContext.Provider>
  );
}

type SheetProps = {
  title: string;
  // Swiping the sheet down closes it
  gestureEnabled: boolean;
  // <ToolbarItem> elements
  buttons: ReactNode;
  children: ReactNode;
};

function Sheet({ title, gestureEnabled, buttons, children }: SheetProps) {
  const options = useMemo(() => ({ gestureEnabled }), [gestureEnabled]);

  return (
    <>
      <Stack.Screen options={options} />
      <Host style={{ flex: 1 }}>
        <NavigationStack>
          <Toolbar>
            <FormGroup
              modifiers={[navigationTitle(title), navigationBarTitleDisplayMode("inline")]}>
              {children}
            </FormGroup>
            <Toolbar.Content>{buttons}</Toolbar.Content>
          </Toolbar>
        </NavigationStack>
      </Host>
    </>
  );
}

// While the form has changes, swiping it down is off (gestureEnabled), so useDiscardGuard can ask
// first: usePreventRemove does not catch the dismissal of a zoomed sheet, which expo-router only
// blocks when gestureEnabled is false.
export function SheetForm({ title, canSave, dirty, onSave, children }: SheetFormProps) {
  const whenPresented = useContext(WhenPresentedContext);

  return (
    <Sheet
      title={title}
      gestureEnabled={!dirty}
      buttons={
        <>
          <ToolbarItem placement="cancellationAction">
            <Button
              role="close"
              label={t.common.cancel}
              systemImage="xmark"
              onPress={() => whenPresented(() => router.back())}
            />
          </ToolbarItem>
          <ToolbarItem placement="confirmationAction">
            <Button
              label={t.common.save}
              systemImage="checkmark"
              modifiers={[disabled(!canSave)]}
              onPress={() => whenPresented(onSave)}
            />
          </ToolbarItem>
        </>
      }>
      {children}
    </Sheet>
  );
}

// "Done" and "Edit" as words, like the details of a contact
export function SheetDetails({ title, onEdit, children }: SheetDetailsProps) {
  const whenPresented = useContext(WhenPresentedContext);

  return (
    <Sheet
      title={title}
      gestureEnabled
      buttons={
        <>
          <ToolbarItem placement="cancellationAction">
            <Button label={t.common.finish} onPress={() => whenPresented(() => router.back())} />
          </ToolbarItem>
          <ToolbarItem placement="primaryAction">
            <Button label={t.common.edit} onPress={() => whenPresented(onEdit)} />
          </ToolbarItem>
        </>
      }>
      {children}
    </Sheet>
  );
}

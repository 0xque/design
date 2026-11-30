# Querencia Mobile — native Android / Jetpack Compose

Six reusable primitives extracted from the Android Track launcher. This is a separate
native library and sample application. The web gallery links equivalent web patterns;
it does not render Compose or imply that a browser preview is an APK.

The library has no network, database, Rust, Android Home role, app enumeration,
account, authentication, permission, or Track data dependencies. The demo uses
three synthetic items: Read, Sketch and Listen. It can be installed as a normal
app without becoming a launcher.

## Build and run

Use JDK 21 and Android SDK platform 37, matching the current Track Android build.

```bash
cd native/compose
./gradlew :mobile:testDebugUnitTest :demo:assembleDebug
adb install -r demo/build/outputs/apk/debug/demo-debug.apk
adb shell am start -n art.querencia.mobile.demo/.DemoActivity
```

A connected emulator/device can run the seven native interaction checks:

```bash
./gradlew :demo:connectedDebugAndroidTest
```

No APK is published by the native CI. The workflow compiles the sample and instrumentation test APK and runs
JVM unit tests; a green build alone does not establish physical-device or TalkBack behavior.
See the inventory's evidence fields for what was actually exercised and on which commit.

## Use

Add `mobile` as a local Gradle library module and `implementation(project(":mobile"))`
to your Android app. All Kotlin sources are in
`mobile/src/main/kotlin/art/querencia/mobile/`. Preserve `LICENSE` and `NOTICE.md`.

```kotlin
MobileTheme(dark = isSystemInDarkTheme()) {
    MobileSectionHeading("Items", "Your next three choices")
    MobileCommand("Add", onClick = ::addItem, accessibilityLabel = "Add item")
}
```

Use `LocalMobileColors` or supply `MobileColors` to adapt the monochrome palette.
The library uses system sans-serif. No proprietary font is bundled. System animation
scaling is respected, and `MobileTheme(reduceMotion = true)` can additionally suppress
settling and popup/reorder animation. A drag still follows the finger directly.

### Gesture drawer and motion primitive

`rememberDrawerMotion()` returns a controlled motion object with `progress`, `target`,
`visible`, and `settleAt(DrawerAnchor)`. `DrawerScene` accepts caller-owned background
and sheet content. Pass the sheet header's `LayoutCoordinates` to its `drawer` callback
so only that header initiates closing drags. The scene provides a 56 dp accessible
open handle and handles Android Back while visible. The host supplies the visible
close command. Use full-window bounds so system insets and gesture exclusions apply.

```kotlin
val motion = rememberDrawerMotion()
DrawerScene(
    motion = motion,
    enabled = true,
    onOpen = { motion.settleAt(DrawerAnchor.Open) },
    home = { /* Caller content */ },
    drawer = { registerHeader ->
        Column {
            MobileCommand(
                "Close drawer",
                { motion.settleAt(DrawerAnchor.Closed) },
                Modifier.fillMaxWidth().onGloballyPositioned(registerHeader),
                enabled = motion.target == DrawerAnchor.Open,
            )
            // Caller sheet content
        }
    },
)
```

The state machine uses touch slop, position plus velocity settling, immediate direction
reversal and cancellation to the starting destination. It clears existing background focus and
moves focus into the sheet when opened, while hiding background accessibility. It does not intercept scrolling inside the sheet.

The sheet stays composed outside the clipped viewport while closed. Its remembered content
and scroll state survive closing, which avoids mounting the entire subtree on the first drag
frame. Closed content is removed from the exposed semantics tree and blocked from keyboard
focus. A partial drag clears background focus even before its destination changes; cancellation
clears any sheet focus and hides the keyboard. The initial closed scene leaves caller focus alone.
Disable all caller-owned focusable controls and scrolling while the target is closed. Pass
`enabled = motion.target == DrawerAnchor.Open` to commands and `verticalScroll`, or use the
equivalent `userScrollEnabled` on a lazy container. This lets keyboard traversal skip retained
content; the scene's focus boundary prevents entry but cannot disable arbitrary caller controls.
Observe `motion.visible` to pause caller-owned work or reset search/scroll state after closing
when your product needs it; closing the sheet no longer disposes that work or resets `remember`
state automatically.

### Anchored actions

Place `AnchoredActionMenu` inside the same `Box` as its trigger. Supply arbitrary
labels/callbacks and an `onDismiss`. Menu and Shift+F10 can open it through
`Modifier.actionMenuKey`. Back, Escape and outside tap dismiss it. Tab or arrow keys
navigate its actions. The first action receives focus; the popup scrolls when large
text or a short window makes the actions taller than available space. Bounds clamp
inside the display and the animation pivot remains attached to the trigger.

### Reorderable Favorites

`ReorderableFavorites` accepts stable `FavoriteItem(id, label)` values, a caller-owned
leading icon slot, arbitrary actions, `onActivate`, and `onDrop(original, reordered)`.
It never persists or launches anything itself. Commit the supplied order only if your
current IDs still match `original`; `reorderVisibleItems` can update visible entries
while preserving filtered-out slots. Duplicate IDs are rejected.

The grip follows the finger. Neighbors move around it. Cancellation, Escape, Back,
rotation, removal and a return to the original slot do not commit a new order.
Long press, the Menu key, Shift+F10, a grip tap, or TalkBack actions expose Move up/down.
The caller must keep the list finite and laid out; this extraction is not a virtualized
large-list reordering engine.

## Native and web mapping

- Drawer scene/motion → existing web **Elastic drawer** and **Spring playground**.
- Anchored action menu → existing web **Liquid menu** (different animation/material).
- Reorderable Favorites → existing web **Fluid reorder grid** (list vs grid semantics).
- Section heading/command → existing web **Surfaces** and **Buttons**.

The native implementations are separate platform code, not new web duplicates.
`../../public/library/mobile-inventory.json` records the Track files and exact revision,
adaptations and verification status. App-specific Home, tasks, settings, pairing, focus
policy and synchronization screens remain in Track.

## Review checklist

Run at 360 dp and the largest text setting in both themes. Drag slowly, flick, reverse,
and cancel the drawer and reorder gesture. Test Menu/Shift+F10, Tab, arrows, Back,
TalkBack actions, Android animation scale 0, and the explicit Reduced motion toggle.
Inspect the anchored menu near the top/bottom corners and after rotation. Native JVM
tests cover unequal item heights, cancellation, stale state, cutouts, velocity thresholds
and popup clamping. Native interaction tests hold real pointers to verify drawer travel,
Favorites preview, cancellation and drop, and exercise keyboard focus and ordinary commands.
The held-drawer check also verifies closed content stays out of the semantics tree and keyboard
traversal both before a drag and after cancellation.
Actual Android screenshots are written to the sample app's external-files `smoke/<evidenceLabel>/`
directory. These captures are separate from browser documentation screenshots.

## License

MIT, Copyright (c) 2026 0xQuerencia. Preserve the adjacent `LICENSE` and `NOTICE.md`.
The surrounding web repository retains its existing licensing and notices.

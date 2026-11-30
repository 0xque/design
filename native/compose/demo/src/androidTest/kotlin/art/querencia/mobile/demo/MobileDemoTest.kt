// SPDX-License-Identifier: MIT
// Copyright (c) 2026 0xQuerencia
package art.querencia.mobile.demo

import android.graphics.Bitmap
import android.view.KeyEvent
import android.view.ViewConfiguration
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsFocused
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasScrollAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.isDisplayed
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.test.performTouchInput
import androidx.test.platform.app.InstrumentationRegistry
import java.io.File
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test

class MobileDemoTest {
    @get:Rule val rule = createAndroidComposeRule<DemoActivity>()

    @Test fun drawerHasAnAccessibleOpenControlAndBackDismisses() {
        rule.onNodeWithContentDescription("Open demo drawer").performClick()
        rule.onNodeWithText("Gesture drawer").assertIsDisplayed()
        capture("native-demo-dark-drawer")
        pressBack()
        rule.onNodeWithContentDescription("Open demo drawer").assertIsDisplayed()
    }

    @Test fun actionsStayAttachedAndBackDismissesWithoutActivation() {
        val trigger = rule.onNodeWithContentDescription("Open actions").performScrollTo()
        val handleTop = rule.onNodeWithContentDescription("Open demo drawer").fetchSemanticsNode().boundsInRoot.top
        val overlap = trigger.fetchSemanticsNode().boundsInRoot.bottom - handleTop + 1f
        if (overlap > 0f) {
            // The fixed drawer handle overlays the bottom of the scroll viewport.
            // Move the whole trigger above it before a physical center click.
            rule.onNode(hasScrollAction()).performSemanticsAction(SemanticsActions.ScrollBy) { it(0f, overlap) }
        }
        assertTrue("The action trigger must be above the drawer handle", trigger.fetchSemanticsNode().boundsInRoot.bottom <= handleTop)
        trigger.performClick()
        val inspectAction = rule.onNodeWithText("Inspect item")
        // Popup owns a separate native window; assert its actual displayed bounds.
        try {
            rule.waitUntil(timeoutMillis = 5_000) { inspectAction.isDisplayed() }
        } catch (failure: Throwable) {
            capture("native-demo-popup-visibility-failure")
            throw failure
        }
        inspectAction.assertIsDisplayed()
        capture("native-demo-anchored-menu")
        pressBack()
        rule.onNodeWithText("Inspect item").assertDoesNotExist()
        rule.onNodeWithText("Choose an item or reorder the list.").assertExists()
    }

    @Test fun favoritesCanMoveWithoutDragging() {
        rule.onNodeWithContentDescription("Reorder Read").performScrollTo().performClick()
        rule.onNodeWithText("Move down").performClick()
        rule.onNodeWithText("Order saved: Sketch, Read, Listen").assertExists()
    }

    @Test fun keyboardFocusMovesIntoTheDrawerAndPopup() {
        // A real hardware navigation event leaves Android touch mode. Compose's
        // system-defined button focus deliberately rejects focus while in touch mode.
        sendKey(KeyEvent.KEYCODE_TAB)
        rule.onNodeWithContentDescription("Open drawer")
            .performScrollTo()
            .performSemanticsAction(SemanticsActions.RequestFocus) { it() }
            .assertIsFocused()
        sendKey(KeyEvent.KEYCODE_ENTER)
        rule.onNodeWithContentDescription("Close demo drawer").assertIsFocused()
        pressBack()
        rule.onNodeWithContentDescription("Open actions")
            .performScrollTo()
            .performSemanticsAction(SemanticsActions.RequestFocus) { it() }
            .assertIsFocused()
        sendKey(KeyEvent.KEYCODE_MENU)
        rule.onNodeWithText("Inspect item").assertIsFocused()
        sendKey(KeyEvent.KEYCODE_DPAD_DOWN)
        rule.onNodeWithText("Duplicate item").assertIsFocused()
        capture("native-demo-keyboard-menu")
        sendKey(KeyEvent.KEYCODE_ENTER)
        rule.onNodeWithText("Duplicated sample item").assertExists()
    }

    @Test fun heldDrawerDragFollowsThePointerAndCancelRestoresTheBackground() {
        assertClosedDrawerDoesNotReceiveKeyboardFocus()
        val root = rule.onRoot().fetchSemanticsNode().boundsInRoot
        val handle = rule.onNodeWithContentDescription("Open demo drawer").fetchSemanticsNode().boundsInRoot
        val start = handle.center - root.topLeft
        val firstDistance = root.height * 0.22f
        val nextDistance = root.height * 0.12f
        rule.onRoot().performTouchInput {
            down(start)
            moveTo(start + Offset(0f, -firstDistance), delayMillis = 160)
        }
        val firstTop = rule.onNodeWithText("Gesture drawer").fetchSemanticsNode().boundsInRoot.top
        assertTrue("The sheet must remain partially open while the pointer is held", firstTop > root.center.y)
        capture("native-demo-drawer-partial")
        rule.onRoot().performTouchInput {
            moveTo(start + Offset(0f, -firstDistance - nextDistance), delayMillis = 160)
        }
        val secondTop = rule.onNodeWithText("Gesture drawer").fetchSemanticsNode().boundsInRoot.top
        assertEquals("Sheet travel must match held pointer travel", nextDistance, firstTop - secondTop, 3f)
        rule.onRoot().performTouchInput { cancel() }
        rule.onNodeWithContentDescription("Open demo drawer").assertIsDisplayed()
        rule.onNodeWithText("Gesture drawer").assertDoesNotExist()
        assertClosedDrawerDoesNotReceiveKeyboardFocus()
        capture("native-demo-drawer-cancelled")
    }

    private fun assertClosedDrawerDoesNotReceiveKeyboardFocus() {
        rule.onNodeWithContentDescription("Close demo drawer").assertDoesNotExist()
        rule.onNodeWithContentDescription("Done").assertDoesNotExist()
        // The retained drawer's scroll container must not leak into the merged tree.
        rule.onNode(hasScrollAction()).assertExists()
        sendKey(KeyEvent.KEYCODE_TAB)
        rule.onNodeWithContentDescription("Open demo drawer")
            .performSemanticsAction(SemanticsActions.RequestFocus) { it() }
            .assertIsFocused()
        // The sheet follows this handle in composition order. Next must wrap to
        // visible Home content, skipping every retained closed-sheet command.
        sendKey(KeyEvent.KEYCODE_TAB)
        rule.onNodeWithContentDescription("Light theme").assertIsFocused().assertIsDisplayed()
    }

    @Test fun favoriteGripPreviewsCancelsAndCommitsOnlyOnDrop() {
        rule.onNodeWithContentDescription("Reorder Sketch").performScrollTo()
        rule.onNodeWithContentDescription("Reorder Read").assertIsDisplayed()
        rule.onNodeWithContentDescription("Reorder Sketch").assertIsDisplayed()
        val root = rule.onRoot().fetchSemanticsNode().boundsInRoot
        val grip = rule.onNodeWithContentDescription("Reorder Read").fetchSemanticsNode().boundsInRoot
        val secondRow = rule.onNode(hasText("Sketch") and hasClickAction()).fetchSemanticsNode().boundsInRoot
        val firstTop = rule.onNodeWithText("Read", useUnmergedTree = true).fetchSemanticsNode().boundsInRoot.top
        val start = grip.center - root.topLeft
        val travel = secondRow.height * 0.85f + ViewConfiguration.get(rule.activity).scaledTouchSlop
        val end = start + Offset(0f, travel)
        assertTrue("The measured gesture must stay inside the viewport", end.y < root.height)
        rule.onRoot().performTouchInput {
            down(start)
            moveTo(start + Offset(0f, travel / 2), delayMillis = 120)
            moveTo(end, delayMillis = 120)
        }
        val previewTop = rule.onNodeWithText("Read", useUnmergedTree = true).fetchSemanticsNode().boundsInRoot.top
        assertTrue("The row must follow the held grip", previewTop > firstTop + secondRow.height / 2)
        rule.onNodeWithText("Choose an item or reorder the list.").assertExists()
        capture("native-demo-favorites-preview")
        rule.onRoot().performTouchInput { cancel() }
        rule.onNodeWithText("Choose an item or reorder the list.").assertExists()
        val restoredTop = rule.onNodeWithText("Read", useUnmergedTree = true).fetchSemanticsNode().boundsInRoot.top
        assertEquals("Cancellation restores the initial row position", firstTop, restoredTop, 3f)
        capture("native-demo-favorites-cancelled")
        rule.onRoot().performTouchInput {
            down(start)
            moveTo(start + Offset(0f, travel / 2), delayMillis = 120)
            moveTo(end, delayMillis = 120)
            up()
        }
        rule.onNodeWithText("Order saved: Sketch, Read, Listen").assertExists()
        val sketchTop = rule.onNodeWithText("Sketch", useUnmergedTree = true).fetchSemanticsNode().boundsInRoot.top
        val readTop = rule.onNodeWithText("Read", useUnmergedTree = true).fetchSemanticsNode().boundsInRoot.top
        assertTrue("Committed order must match the preview", sketchTop < readTop)
        rule.onNodeWithText("Show details").assertDoesNotExist()
        capture("native-demo-favorites-drop")
    }

    @Test fun lightThemeAndReducedMotionKeepTheSameCommands() {
        rule.onNodeWithContentDescription("Light theme").performClick()
        rule.onNodeWithContentDescription("Toggle reduced motion").performClick()
        rule.onNodeWithContentDescription("Open demo drawer").performClick()
        rule.onNodeWithText("Gesture drawer").assertIsDisplayed()
        rule.onNodeWithContentDescription("Close demo drawer").performClick()
        rule.onNodeWithContentDescription("Open demo drawer").assertIsDisplayed()
        capture("native-demo-light-reduced-motion")
    }

    private fun pressBack() = sendKey(KeyEvent.KEYCODE_BACK)

    private fun sendKey(keyCode: Int) {
        InstrumentationRegistry.getInstrumentation().sendKeyDownUpSync(keyCode)
        rule.waitForIdle()
    }

    private fun capture(name: String) {
        rule.waitForIdle()
        val bitmap = InstrumentationRegistry.getInstrumentation().uiAutomation.takeScreenshot()
            ?: error("Android could not capture the native sample")
        val label = InstrumentationRegistry.getArguments().getString("evidenceLabel", "default")
            .replace(Regex("[^A-Za-z0-9_-]"), "_")
        val directory = File(rule.activity.getExternalFilesDir(null), "smoke/$label").apply { mkdirs() }
        File(directory, "$name.png").outputStream().use { bitmap.compress(Bitmap.CompressFormat.PNG, 100, it) }
        bitmap.recycle()
    }
}

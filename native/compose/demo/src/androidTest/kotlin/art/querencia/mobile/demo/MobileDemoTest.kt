// SPDX-License-Identifier: MIT
// Copyright (c) 2026 0xQuerencia
package art.querencia.mobile.demo

import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsFocused
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performKeyInput
import androidx.compose.ui.test.pressKey
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.test.espresso.Espresso.pressBack
import org.junit.Rule
import org.junit.Test

class MobileDemoTest {
    @get:Rule val rule = createAndroidComposeRule<DemoActivity>()

    @Test fun drawerHasAnAccessibleOpenControlAndBackDismisses() {
        rule.onNodeWithContentDescription("Open demo drawer").performClick()
        rule.onNodeWithText("Gesture drawer").assertIsDisplayed()
        pressBack()
        rule.onNodeWithContentDescription("Open demo drawer").assertIsDisplayed()
    }

    @Test fun actionsStayAttachedAndBackDismissesWithoutActivation() {
        rule.onNodeWithContentDescription("Open actions").performScrollTo().performClick()
        rule.onNodeWithText("Inspect item").assertIsDisplayed()
        pressBack()
        rule.onNodeWithText("Inspect item").assertDoesNotExist()
        rule.onNodeWithText("Choose an item or reorder the list.").assertExists()
    }

    @Test fun favoritesCanMoveWithoutDragging() {
        rule.onNodeWithContentDescription("Reorder Read").performClick()
        rule.onNodeWithText("Move down").performClick()
        rule.onNodeWithText("Order saved: Sketch, Read, Listen").assertExists()
    }

    @Test fun keyboardFocusMovesIntoTheDrawerAndPopup() {
        rule.onNodeWithContentDescription("Open drawer")
            .performScrollTo()
            .performSemanticsAction(SemanticsActions.RequestFocus) { it() }
            .performKeyInput { pressKey(Key.Enter) }
        rule.onNodeWithContentDescription("Close demo drawer").assertIsFocused()
        pressBack()
        rule.onNodeWithContentDescription("Open actions")
            .performScrollTo()
            .performSemanticsAction(SemanticsActions.RequestFocus) { it() }
            .performKeyInput { pressKey(Key.Menu) }
        rule.onNodeWithText("Inspect item").assertIsFocused()
            .performKeyInput { pressKey(Key.DirectionDown) }
        rule.onNodeWithText("Duplicate item").assertIsFocused()
            .performKeyInput { pressKey(Key.Enter) }
        rule.onNodeWithText("Duplicated sample item").assertExists()
    }

    @Test fun lightThemeAndReducedMotionKeepTheSameCommands() {
        rule.onNodeWithContentDescription("Light theme").performClick()
        rule.onNodeWithContentDescription("Toggle reduced motion").performClick()
        rule.onNodeWithContentDescription("Open demo drawer").performClick()
        rule.onNodeWithText("Gesture drawer").assertIsDisplayed()
        rule.onNodeWithContentDescription("Close demo drawer").performClick()
        rule.onNodeWithContentDescription("Open demo drawer").assertIsDisplayed()
    }
}

// SPDX-License-Identifier: MIT
// Copyright (c) 2026 0xQuerencia
package art.querencia.mobile.demo

import androidx.compose.ui.test.assertExists
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertDoesNotExist
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.longClick
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTouchInput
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
        rule.onNodeWithText("Open actions").performClick()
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

    @Test fun lightThemeAndReducedMotionKeepTheSameCommands() {
        rule.onNodeWithContentDescription("Light theme").performClick()
        rule.onNodeWithContentDescription("Toggle reduced motion").performClick()
        rule.onNodeWithContentDescription("Open demo drawer").performClick()
        rule.onNodeWithText("Gesture drawer").assertIsDisplayed()
        rule.onNodeWithContentDescription("Close demo drawer").performClick()
        rule.onNodeWithContentDescription("Open demo drawer").assertIsDisplayed()
    }
}

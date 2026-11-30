// SPDX-License-Identifier: MIT
// Copyright (c) 2026 0xQuerencia
package art.querencia.mobile.demo

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.SystemBarStyle
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import art.querencia.mobile.AnchoredActionMenu
import art.querencia.mobile.DrawerAnchor
import art.querencia.mobile.DrawerScene
import art.querencia.mobile.FavoriteItem
import art.querencia.mobile.LocalMobileColors
import art.querencia.mobile.MobileCommand
import art.querencia.mobile.MobileSectionHeading
import art.querencia.mobile.MobileText
import art.querencia.mobile.MobileTheme
import art.querencia.mobile.ReorderableFavorites
import art.querencia.mobile.actionMenuKey
import art.querencia.mobile.rememberDrawerMotion

/** A native component demo. No launcher role, permissions, server or personal data. */
class DemoActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            MobileDemo { dark ->
                val style = if (dark) SystemBarStyle.dark(android.graphics.Color.TRANSPARENT)
                    else SystemBarStyle.light(android.graphics.Color.TRANSPARENT, android.graphics.Color.TRANSPARENT)
                enableEdgeToEdge(statusBarStyle = style, navigationBarStyle = style)
            }
        }
    }
}

@Composable
private fun MobileDemo(onThemeChange: (Boolean) -> Unit) {
    var dark by rememberSaveable { mutableStateOf(true) }
    LaunchedEffect(dark) { onThemeChange(dark) }
    var reduced by rememberSaveable { mutableStateOf(false) }
    var ids by rememberSaveable { mutableStateOf(listOf("read", "sketch", "listen")) }
    var output by rememberSaveable { mutableStateOf("Choose an item or reorder the list.") }
    val labels = mapOf("read" to "Read", "sketch" to "Sketch", "listen" to "Listen")
    MobileTheme(dark = dark, reduceMotion = reduced) {
        val colors = LocalMobileColors.current
        val drawer = rememberDrawerMotion()
        var menu by remember { mutableStateOf(false) }
        DrawerScene(
            motion = drawer,
            enabled = true,
            openLabel = "Open demo drawer",
            onOpen = { drawer.settleAt(DrawerAnchor.Open) },
            home = {
                Column(
                    Modifier.fillMaxSize().statusBarsPadding().verticalScroll(rememberScrollState())
                        .padding(start = 24.dp, end = 24.dp, top = 24.dp, bottom = 88.dp),
                    verticalArrangement = Arrangement.spacedBy(24.dp),
                ) {
                    MobileSectionHeading("Querencia Mobile", "Android · Jetpack Compose · local sample")
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        MobileCommand(if (dark) "Light theme" else "Dark theme", { dark = !dark }, Modifier.weight(1f))
                        MobileCommand(if (reduced) "Motion off" else "Motion on", { reduced = !reduced }, Modifier.weight(1f), accessibilityLabel = "Toggle reduced motion")
                    }
                    MobileSectionHeading("Favorites", "Drag a grip, or open actions to move an item.")
                    ReorderableFavorites(
                        entries = ids.map { FavoriteItem(it, labels.getValue(it)) },
                        modifier = Modifier.testTag("favorites"),
                        onActivate = { output = "Selected ${it.label}" },
                        onDrop = { original, next ->
                            if (ids == original) {
                                ids = next
                                output = "Order saved: ${next.joinToString { labels.getValue(it) }}"
                            }
                        },
                        actions = { item -> listOf("Show details" to { output = "Details for ${item.label}" }) },
                        leading = { item ->
                            Box(Modifier.size(32.dp).background(colors.muted, CircleShape), contentAlignment = Alignment.Center) {
                                MobileText(item.label.take(1), Modifier.clearAndSetSemantics {})
                            }
                        },
                    )
                    MobileSectionHeading("Anchored actions", "A focusable popup attached to its trigger.")
                    Box {
                        MobileCommand("Open actions", { menu = true }, Modifier.actionMenuKey { menu = true })
                        if (menu) AnchoredActionMenu(
                            title = "Sample item",
                            actions = listOf("Inspect item" to { output = "Inspected sample item" }, "Duplicate item" to { output = "Duplicated sample item" }),
                            onDismiss = { menu = false },
                        )
                    }
                    MobileText(output, Modifier.testTag("demo-output"), TextStyle(color = colors.secondary, fontSize = 14.sp))
                    MobileCommand("Open drawer", { drawer.settleAt(DrawerAnchor.Open) }, primary = true)
                    MobileText("Pull the bottom handle. The sheet follows your finger, then settles when released.", style = TextStyle(color = colors.secondary, fontSize = 14.sp))
                }
            },
            drawer = { registerHandle ->
                Column(
                    Modifier.fillMaxSize()
                        .verticalScroll(rememberScrollState(), enabled = drawer.target == DrawerAnchor.Open)
                        .padding(horizontal = 24.dp),
                ) {
                    Box(
                        Modifier.fillMaxWidth().heightIn(min = 56.dp).onGloballyPositioned(registerHandle)
                            .clickable(enabled = drawer.target == DrawerAnchor.Open, role = Role.Button) { drawer.settleAt(DrawerAnchor.Closed) }
                            .semantics { contentDescription = "Close demo drawer" },
                        contentAlignment = Alignment.Center,
                    ) {
                        MobileText("Close drawer", style = TextStyle(fontSize = 14.sp))
                    }
                    MobileSectionHeading("Gesture drawer", "Pull the header down, tap Close, or press Back.")
                    MobileText("This is a native Compose specimen. Content and callbacks belong to the caller.", Modifier.padding(vertical = 24.dp))
                    MobileCommand("Done", { drawer.settleAt(DrawerAnchor.Closed) }, enabled = drawer.target == DrawerAnchor.Open, primary = true)
                }
            },
        )
    }
}

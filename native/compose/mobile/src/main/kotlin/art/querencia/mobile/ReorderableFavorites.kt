// SPDX-License-Identifier: MIT
// Copyright (c) 2026 0xQuerencia
// Adapted from Track ui/Favorites.kt; see NOTICE.md.
package art.querencia.mobile

import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.CustomAccessibilityAction
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.customActions
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.zIndex
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.border
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.type
import androidx.compose.ui.input.key.onPreviewKeyEvent
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.TextStyle

/** Stable identity and caller-owned label; applications supply their own icons and actions. */
data class FavoriteItem(val id: String, val label: String)

/**
 * Controlled Favorites/reorder list. A drop commits once; cancellation never calls onDrop.
 * Long press, Menu / Shift+F10, and accessibility actions share the same move operations.
 */
@Composable
fun ReorderableFavorites(
    entries: List<FavoriteItem>,
    onActivate: (FavoriteItem) -> Unit,
    onDrop: (original: List<String>, reordered: List<String>) -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    actions: (FavoriteItem) -> List<Pair<String, () -> Unit>> = { emptyList() },
    leading: @Composable (FavoriteItem) -> Unit = { MobileText(it.label.take(1), Modifier.size(32.dp).clearAndSetSemantics {}) },
) {
    if (entries.isEmpty()) return

    val colors = LocalMobileColors.current
    val reduceMotion = LocalMobileReducedMotion.current
    val order = entries.map { it.id }
    require(order.distinct().size == order.size) { "Favorites require unique stable IDs" }
    val heights = remember { mutableStateMapOf<String, Int>() }
    val canReorder = order.size > 1 && order.distinct().size == order.size
    var drag by remember(order, enabled) { mutableStateOf<ReorderDrag?>(null) }
    var preview by remember(order, enabled) { mutableStateOf<ReorderPreview?>(null) }
    var menuFor by remember { mutableStateOf<String?>(null) }
    val commit by rememberUpdatedState(onDrop)
    LaunchedEffect(order, enabled) {
        if (!enabled || order.none { it == menuFor }) menuFor = null
    }
    fun slots() = order.map { ReorderSlot(it, heights[it] ?: 0) }
    fun cancelDrag() {
        drag?.cancel()
        drag = null
        preview = null
    }
    BackHandler(enabled = drag != null) { cancelDrag() }

    Column(modifier.onPreviewKeyEvent { event ->
        if (drag != null && event.key == Key.Escape && event.type == KeyEventType.KeyDown) {
            cancelDrag()
            true
        } else false
    }) {
        entries.forEach { entry ->
            val id = entry.id
            key(id) {
                val moveActions = if (canReorder) {
                    listOf("Move up" to -1, "Move down" to 1).mapNotNull { (label, step) ->
                        moveItem(order, id, step)?.let { reordered -> label to { commit(order, reordered) } }
                    }
                } else {
                    emptyList()
                }
                val active = drag
                val current = preview
                val moving = active?.id == id
                val shift = if (active != null && current != null && !moving) active.neighborOffsetPx(id, current.order) else 0f
                val animatedShift by key(order) {
                    animateFloatAsState(
                        shift,
                        if (reduceMotion) androidx.compose.animation.core.snap() else spring(dampingRatio = Spring.DampingRatioNoBouncy, stiffness = Spring.StiffnessMedium),
                        label = "favorite position",
                    )
                }
                val ink = if (moving) colors.canvas else colors.ink
                Row(
                    Modifier.fillMaxWidth()
                        .onSizeChanged { heights[id] = it.height }
                        .zIndex(if (moving) 1f else 0f)
                        .graphicsLayer { translationY = if (moving) current?.draggedOffsetPx ?: 0f else animatedShift }
                        .background(if (moving) colors.ink else colors.canvas, RoundedCornerShape(12.dp)),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    val openMenu = { menuFor = id }
                    val interaction = remember { MutableInteractionSource() }
                    val focused by interaction.collectIsFocusedAsState()
                    val input = if (enabled && active == null) {
                        Modifier.actionMenuKey(openMenu)
                            .combinedClickable(
                                interactionSource = interaction,
                                indication = null,
                                role = Role.Button,
                                onLongClick = openMenu,
                                onLongClickLabel = "Item actions",
                                onClick = { onActivate(entry) },
                            )
                            .semantics {
                                customActions = moveActions.map { (label, action) ->
                                    CustomAccessibilityAction(label) {
                                        action()
                                        true
                                    }
                                }
                            }
                    } else {
                        Modifier
                    }
                    Row(
                        Modifier.weight(1f).heightIn(min = 48.dp).then(input)
                            .border(if (focused) 2.dp else 0.dp, if (focused) colors.ink else Color.Transparent, RoundedCornerShape(8.dp))
                            .padding(horizontal = 6.dp, vertical = 11.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(20.dp),
                    ) {
                        Box {
                            leading(entry)
                            if (enabled && menuFor == id) {
                                AnchoredActionMenu(
                                    title = entry.label,
                                    actions = actions(entry) + moveActions,
                                    onDismiss = { menuFor = null },
                                )
                            }
                        }
                        MobileText(entry.label, style = TextStyle(fontSize = 20.sp, lineHeight = 28.sp, color = ink))
                    }
                    if (canReorder) {
                        val handle = if (!enabled) Modifier else Modifier.pointerInput(order, id) {
                            var ownedDrag: ReorderDrag? = null
                            var originalSlots = emptyList<ReorderSlot>()
                            fun clearDrag() {
                                val owned = ownedDrag ?: return
                                owned.cancel()
                                if (drag === owned) {
                                    drag = null
                                    preview = null
                                }
                                ownedDrag = null
                            }
                            try {
                                detectVerticalDragGestures(
                                    onDragStart = {
                                        originalSlots = slots()
                                        if (drag == null && originalSlots.all { it.heightPx > 0 }) {
                                            ownedDrag = ReorderDrag(originalSlots, id)
                                            drag = ownedDrag
                                        }
                                    },
                                    onVerticalDrag = { _, dy -> preview = ownedDrag?.moveBy(dy) ?: preview },
                                    onDragCancel = ::clearDrag,
                                    onDragEnd = {
                                        val reordered = ownedDrag?.takeIf { slots() == originalSlots }?.drop()
                                        clearDrag()
                                        if (reordered != null) commit(order, reordered)
                                    },
                                )
                            } finally {
                                clearDrag()
                            }
                        }
                        Box(
                            Modifier.size(48.dp).then(handle)
                                .combinedClickable(enabled = enabled && active == null, role = Role.Button, onClick = openMenu)
                                .semantics { contentDescription = "Reorder ${entry.label}" },
                            contentAlignment = Alignment.Center,
                        ) {
                            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                repeat(2) { Box(Modifier.width(18.dp).height(2.dp).background(ink, CircleShape)) }
                            }
                        }
                    }
                }
            }
        }
    }
}

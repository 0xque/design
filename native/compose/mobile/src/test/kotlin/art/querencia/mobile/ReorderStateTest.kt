// SPDX-License-Identifier: MIT
// Copyright (c) 2026 0xQuerencia
// Adapted from Track Launcher; source mapping and modifications are in NOTICE.md and mobile-inventory.json.
package art.querencia.mobile

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class ReorderStateTest {
    private val slots = listOf(ReorderSlot("a", 50), ReorderSlot("b", 80), ReorderSlot("c", 50))

    @Test fun draggingPastUnevenRowsMovesNeighborsAndDropsOnce() {
        val drag = ReorderDrag(slots, "a")
        assertEquals(listOf("a", "b", "c"), drag.moveBy(39f).order)
        val middle = drag.moveBy(2f)
        assertEquals(listOf("b", "a", "c"), middle.order)
        assertEquals(-50f, drag.neighborOffsetPx("b", middle.order), 0f)
        val bottom = drag.moveBy(160f)
        assertEquals(listOf("b", "c", "a"), bottom.order)
        assertEquals(130f, bottom.draggedOffsetPx, 0f)
        assertEquals(bottom.order, drag.drop())
        assertNull(drag.drop())
    }

    @Test fun reversingBackOrCancellingProducesNoCommit() {
        val reversed = ReorderDrag(slots, "c")
        assertEquals(listOf("c", "a", "b"), reversed.moveBy(-130f).order)
        assertEquals(listOf("a", "b", "c"), reversed.moveBy(130f).order)
        assertNull(reversed.drop())

        val cancelled = ReorderDrag(slots, "c")
        cancelled.moveBy(-130f)
        cancelled.cancel()
        assertNull(cancelled.drop())
    }

    @Test fun movingViaAnActionUsesTheSameVisibleOrderAndPreservesOtherPins() {
        val visible = listOf("a", "b", "c")
        val pins = listOf("a", "hidden", "b", "uninstalled", "c")
        val moved = moveItem(visible, "b", -1)!!
        assertEquals(listOf("b", "a", "c"), moved)
        assertEquals(listOf("b", "hidden", "a", "uninstalled", "c"), reorderVisibleItems(pins, visible, moved))
        assertNull(moveItem(visible, "a", -1))
        assertNull(moveItem(visible, "c", 1))
    }

    @Test fun changedOrInvalidPinsCannotBeOverwrittenByAnOldDrop() {
        val previous = listOf("a", "b", "c")
        assertNull(reorderVisibleItems(listOf("b", "a", "c"), previous, listOf("b", "c", "a")))
        assertNull(reorderVisibleItems(previous, previous, listOf("a", "b", "b")))
        assertNull(reorderVisibleItems(previous, previous, previous))
    }
}

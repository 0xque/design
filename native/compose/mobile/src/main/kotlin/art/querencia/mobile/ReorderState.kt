// SPDX-License-Identifier: MIT
// Copyright (c) 2026 0xQuerencia
// Adapted from Track Launcher; source mapping and modifications are in NOTICE.md and mobile-inventory.json.
package art.querencia.mobile

internal data class ReorderSlot(val id: String, val heightPx: Int)

internal data class ReorderPreview(val order: List<String>, val draggedOffsetPx: Float)

internal class ReorderDrag(slots: List<ReorderSlot>, val id: String) {
    val original = slots.map { it.id }
    private val heights = slots.associate { it.id to it.heightPx }
    private val startTop = topOf(original, id)
    private val endTop = heights.values.sum() - heights.getValue(id)
    private val neighbors = original - id
    private var finished = false
    private var preview = ReorderPreview(original, 0f)

    fun moveBy(deltaPx: Float): ReorderPreview {
        if (finished) return preview
        val top = (startTop + preview.draggedOffsetPx + deltaPx).coerceIn(0f, endTop.toFloat())
        // The moving row takes the slot after the midpoints it has crossed in the packed list.
        var packedTop = 0
        var index = 0
        for (neighbor in neighbors) {
            val height = heights.getValue(neighbor)
            if (top < packedTop + height / 2f) break
            packedTop += height
            index++
        }
        val order = neighbors.toMutableList().apply { add(index, id) }
        preview = ReorderPreview(order, top - startTop)
        return preview
    }

    fun neighborOffsetPx(neighbor: String, order: List<String>): Float =
        (topOf(order, neighbor) - topOf(original, neighbor)).toFloat()

    fun drop(): List<String>? {
        if (finished) return null
        finished = true
        return preview.order.takeUnless { it == original }
    }

    fun cancel() {
        finished = true
    }

    private fun topOf(order: List<String>, id: String): Int =
        order.takeWhile { it != id }.sumOf { heights.getValue(it) }
}

internal fun moveItem(order: List<String>, id: String, step: Int): List<String>? {
    val index = order.indexOf(id)
    val destination = index + step
    if (index < 0 || destination !in order.indices || destination == index) return null
    return order.toMutableList().apply { add(destination, removeAt(index)) }
}

/** Replace visible items in place and preserve slots omitted by a caller-owned filter. */
fun reorderVisibleItems(
    pins: List<String>,
    original: List<String>,
    reordered: List<String>,
): List<String>? {
    val moving = original.toSet()
    if (original == reordered || original.size != moving.size ||
        reordered.size != original.size || reordered.toSet() != moving ||
        pins.filter { it in moving } != original
    ) return null

    val replacements = reordered.iterator()
    return pins.map { if (it in moving) replacements.next() else it }
}

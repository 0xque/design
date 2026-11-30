// SPDX-License-Identifier: MIT
// Copyright (c) 2026 0xQuerencia
// Adapted from Track Launcher; source mapping and modifications are in NOTICE.md and mobile-inventory.json.
package art.querencia.mobile

import androidx.compose.animation.core.AnimationState
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateTo
import androidx.compose.animation.core.spring
import androidx.compose.runtime.Composable
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.runtime.structuralEqualityPolicy
import androidx.compose.ui.MotionDurationScale
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch

@Composable
fun rememberDrawerMotion(): DrawerMotion {
    val scope = rememberCoroutineScope()
    val reduced = LocalMobileReducedMotion.current
    val motion = remember(scope) { DrawerMotion(scope) }
    LaunchedEffect(reduced) { motion.setReducedMotion(reduced) }
    return motion
}

class DrawerMotion internal constructor(private val scope: CoroutineScope) {
    var progress by mutableFloatStateOf(0f)
        private set
    var target by mutableStateOf(DrawerAnchor.Closed)
        private set

    private var drag by mutableStateOf<DrawerDrag?>(null)
    private var settle: Job? = null
    private var forceReducedMotion by mutableStateOf(false)

    internal fun setReducedMotion(value: Boolean) {
        forceReducedMotion = value
        if (value) settleAt(target)
    }
    // Composition and input ownership change at visibility boundaries; each
    // animation frame updates only the scene's graphics layers.
    val visible by derivedStateOf(structuralEqualityPolicy()) {
        target == DrawerAnchor.Open || drag != null || progress > 0f
    }
    val reduceMotion: Boolean
        get() = forceReducedMotion || scope.coroutineContext[MotionDurationScale]?.scaleFactor == 0f

    internal fun beginDrag(origin: DrawerAnchor, geometry: DrawerGeometry): DrawerDrag {
        settle?.cancel()
        return DrawerDrag(origin, progress, geometry).also { drag = it }
    }

    internal fun dragBy(gesture: DrawerDrag, deltaY: Float): Boolean {
        if (drag !== gesture) return false
        gesture.move(deltaY)
        progress = gesture.progress
        return true
    }

    internal fun release(gesture: DrawerDrag, velocityY: Float) {
        if (drag === gesture) settleAt(gesture.release(velocityY), gesture.progressVelocity(velocityY))
    }

    internal fun cancel(gesture: DrawerDrag) {
        if (drag === gesture) settleAt(gesture.origin)
    }

    fun settleAt(anchor: DrawerAnchor, velocity: Float = 0f) {
        drag = null
        settle?.cancel()
        target = anchor
        if (reduceMotion || progress == anchor.progress) {
            progress = anchor.progress
            return
        }
        settle = scope.launch {
            AnimationState(initialValue = progress, initialVelocity = velocity).animateTo(
                targetValue = anchor.progress,
                animationSpec = spring(
                    dampingRatio = Spring.DampingRatioNoBouncy,
                    stiffness = Spring.StiffnessMediumLow,
                    visibilityThreshold = 0.001f,
                ),
            ) {
                progress = value.coerceIn(0f, 1f)
            }
            progress = anchor.progress
        }
    }
}

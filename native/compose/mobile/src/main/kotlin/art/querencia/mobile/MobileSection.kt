// SPDX-License-Identifier: MIT
// Copyright (c) 2026 0xQuerencia
// Adapted from Track ui/mobile/MobileSection.kt. Original MIT notice: native/compose/LICENSE.
package art.querencia.mobile

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.sizeIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/** A wrapping heading landmark; the caption describes caller-owned content. */
@Composable
fun MobileSectionHeading(title: String, detail: String, modifier: Modifier = Modifier) {
    Column(modifier, verticalArrangement = Arrangement.spacedBy(3.dp)) {
        MobileText(title, Modifier.semantics { heading() }, TextStyle(fontSize = 23.sp, lineHeight = 29.sp, fontWeight = FontWeight.SemiBold))
        MobileText(detail, style = TextStyle(fontSize = 13.sp, lineHeight = 19.sp, color = LocalMobileColors.current.secondary))
    }
}

/** A separate 48 dp command target with a caller-supplied accessible label. */
@Composable
fun MobileCommand(
    label: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    accessibilityLabel: String = label,
    enabled: Boolean = true,
    primary: Boolean = false,
) {
    val colors = LocalMobileColors.current
    val shape = RoundedCornerShape(10.dp)
    val interaction = remember { MutableInteractionSource() }
    val focused by interaction.collectIsFocusedAsState()
    val fill = if (primary && enabled) colors.ink else colors.muted
    val ink = if (!enabled) colors.secondary else if (primary) colors.canvas else colors.ink
    Box(
        modifier.sizeIn(minWidth = 48.dp, minHeight = 48.dp)
            .clip(shape).background(fill)
            .border(if (focused) 2.dp else 1.dp, if (focused) colors.ink else colors.border, shape)
            .drawWithContent {
                drawContent()
                if (focused && primary && enabled) {
                    val inset = 4.dp.toPx()
                    drawRoundRect(
                        color = colors.canvas,
                        topLeft = Offset(inset, inset),
                        size = Size((size.width - 2 * inset).coerceAtLeast(0f), (size.height - 2 * inset).coerceAtLeast(0f)),
                        cornerRadius = CornerRadius(6.dp.toPx()),
                        style = Stroke(2.dp.toPx()),
                    )
                }
            }
            .clickable(enabled = enabled, interactionSource = interaction, indication = null, role = Role.Button, onClick = onClick)
            .semantics { contentDescription = accessibilityLabel }
            .padding(horizontal = 12.dp, vertical = 8.dp),
        contentAlignment = Alignment.Center,
    ) {
        MobileText(label, Modifier.clearAndSetSemantics {}, TextStyle(color = ink, fontSize = 14.sp, lineHeight = 20.sp, textAlign = TextAlign.Center))
    }
}

fun Modifier.mobileInputLabel(label: String): Modifier = semantics { contentDescription = label }
fun Modifier.mobileDecorativeHint(): Modifier = clearAndSetSemantics {}

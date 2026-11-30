// SPDX-License-Identifier: MIT
// Copyright (c) 2026 0xQuerencia
package art.querencia.mobile

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

/** Caller-overridable monochrome tokens; no application or font dependency. */
@Immutable
data class MobileColors(
    val canvas: Color,
    val surface: Color,
    val ink: Color,
    val secondary: Color,
    val muted: Color,
    val border: Color,
) {
    companion object {
        val Dark = MobileColors(Color.Black, Color(0xff151515), Color.White, Color(0xffb7b7b7), Color(0xff242424), Color(0xff5e5e5e))
        val Light = MobileColors(Color(0xfff7f7f5), Color.White, Color.Black, Color(0xff5e5e5e), Color(0xffececea), Color(0xff777777))
    }
}

val LocalMobileColors = staticCompositionLocalOf { MobileColors.Light }
val LocalMobileReducedMotion = staticCompositionLocalOf { false }

@Composable
fun MobileTheme(
    dark: Boolean = isSystemInDarkTheme(),
    colors: MobileColors = if (dark) MobileColors.Dark else MobileColors.Light,
    reduceMotion: Boolean = false,
    content: @Composable () -> Unit,
) {
    CompositionLocalProvider(LocalMobileColors provides colors, LocalMobileReducedMotion provides reduceMotion, content = content)
}

@Composable
fun MobileText(text: String, modifier: Modifier = Modifier, style: TextStyle = TextStyle()) {
    BasicText(
        text,
        modifier,
        style = TextStyle(
            color = LocalMobileColors.current.ink,
            fontFamily = FontFamily.SansSerif,
            fontSize = 16.sp,
            lineHeight = 24.sp,
            fontWeight = FontWeight.Normal,
        ).merge(style),
    )
}
